use serde::{Deserialize, Serialize};
use std::collections::{HashMap, HashSet};

#[derive(Clone, Copy, Debug, Deserialize, Eq, Ord, PartialEq, PartialOrd, Serialize)]
#[serde(rename_all = "kebab-case")]
pub enum Kind {
    Choice,
    Judge,
    Blank,
    CodeBlank,
    Short,
    Design,
    Function,
    Coding,
}

#[derive(Clone, Copy, Debug, Deserialize, PartialEq)]
#[serde(rename_all = "lowercase")]
pub enum Difficulty {
    Basic,
    Intermediate,
    Advanced,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Item {
    pub id: String,
    pub kind: Kind,
    topic: String,
    stage: String,
    #[serde(default)]
    source: String,
    search: String,
    difficulty: Difficulty,
    #[serde(default)]
    missing: bool,
    #[serde(default)]
    pub answers: Vec<String>,
    #[serde(default = "default_points")]
    pub points: u32,
}

fn default_points() -> u32 {
    1
}

impl Item {
    pub fn grade(&self, response: &str) -> Option<bool> {
        if self.answers.is_empty() || response.trim().is_empty() {
            return None;
        }
        let correct = if self.kind == Kind::Blank {
            self.answers
                .iter()
                .any(|answer| canonical(response).eq(canonical(answer)))
        } else {
            self.answers.iter().any(|answer| answer == response)
        };
        Some(correct)
    }
}

fn canonical(value: &str) -> impl Iterator<Item = char> + '_ {
    value
        .trim()
        .chars()
        .filter(|c| !matches!(c, ' ' | '\t'))
        .map(|c| if c == '−' { '-' } else { c })
        .flat_map(char::to_lowercase)
}

#[derive(Default, Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct Filter {
    source: String,
    stage: String,
    topic: String,
    kind: Option<Kind>,
    difficulty: Option<Difficulty>,
    query: String,
    scope: Option<HashSet<String>>,
}

#[derive(Default)]
pub struct Bank {
    items: Vec<Item>,
    index: HashMap<String, usize>,
}

impl Bank {
    pub fn new(items: Vec<Item>) -> Result<Self, String> {
        let mut index = HashMap::new();
        for (position, item) in items.iter().enumerate() {
            if item.id.is_empty() || index.insert(item.id.clone(), position).is_some() {
                return Err(format!("Invalid or duplicate question id: {}", item.id));
            }
            if item.points == 0
                || matches!(item.kind, Kind::Choice | Kind::Judge | Kind::Blank)
                    == item.answers.is_empty()
            {
                return Err(format!("Invalid answer key: {}", item.id));
            }
        }
        Ok(Self { items, index })
    }

    pub fn item(&self, id: &str) -> Option<&Item> {
        self.index.get(id).and_then(|&i| self.items.get(i))
    }

    pub fn usable(&self, id: &str) -> bool {
        self.item(id).is_some_and(|item| !item.missing)
    }

    pub fn filter(&self, filter: &Filter) -> Vec<String> {
        self.items
            .iter()
            .filter(|item| {
                (filter.source.is_empty() || item.source == filter.source)
                    && (filter.stage.is_empty() || item.stage == filter.stage)
                    && (filter.topic.is_empty() || item.topic == filter.topic)
                    && filter.kind.is_none_or(|kind| item.kind == kind)
                    && filter
                        .difficulty
                        .is_none_or(|difficulty| item.difficulty == difficulty)
                    && filter
                        .scope
                        .as_ref()
                        .is_none_or(|scope| scope.contains(&item.id))
                    && filter
                        .query
                        .split_whitespace()
                        .all(|part| item.search.contains(part))
            })
            .map(|item| item.id.clone())
            .collect()
    }

    pub fn paper(&self, source: &str) -> Vec<String> {
        self.items
            .iter()
            .filter(|item| !source.is_empty() && item.source == source && !item.missing)
            .map(|item| item.id.clone())
            .collect()
    }

    pub fn draw(
        &self,
        candidates: &[String],
        priority: &[String],
        count: usize,
        seed: u32,
    ) -> Vec<String> {
        let priority: HashSet<_> = priority.iter().collect();
        let mut seen = HashSet::new();
        let (mut first, mut rest): (Vec<_>, Vec<_>) = candidates
            .iter()
            .filter(|id| self.usable(id) && seen.insert(*id))
            .partition(|id| priority.contains(id));
        let mut seed = u64::from(seed);
        shuffle(&mut first, &mut seed);
        shuffle(&mut rest, &mut seed);
        first.into_iter().chain(rest).take(count).cloned().collect()
    }
}

fn shuffle<T>(items: &mut [T], seed: &mut u64) {
    for i in (1..items.len()).rev() {
        *seed = seed.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mixed = (*seed ^ (*seed >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        let mixed = (mixed ^ (mixed >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        let index = ((mixed ^ (mixed >> 31)) % (i as u64 + 1)) as usize;
        items.swap(i, index);
    }
}

#[cfg(test)]
pub fn test_bank() -> Bank {
    let items = serde_json::from_str(r#"[
      {"id":"a","kind":"choice","topic":"c","stage":"mid","source":"p","search":"alpha beta","difficulty":"basic","answers":["1"]},
      {"id":"b","kind":"blank","topic":"c","stage":"mid","source":"p","search":"beta","difficulty":"intermediate","answers":["-2"]},
      {"id":"c","kind":"short","topic":"s","stage":"mid","source":"p","search":"alpha","difficulty":"intermediate"},
      {"id":"d","kind":"coding","topic":"s","stage":"final","source":"p","search":"gamma","difficulty":"advanced","missing":true}
    ]"#).expect("valid test question data");
    Bank::new(items).expect("valid test bank")
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn source_order_and_filters() {
        let bank = test_bank();
        assert_eq!(bank.paper("p"), ["a", "b", "c"]);
        assert_eq!(
            bank.filter(&Filter {
                query: "alpha beta".into(),
                ..Filter::default()
            }),
            ["a"]
        );
        assert_eq!(
            bank.filter(&Filter {
                difficulty: Some(Difficulty::Advanced),
                ..Filter::default()
            }),
            ["d"]
        );
    }
    #[test]
    fn prioritizes_unique_eligible_questions() {
        let bank = test_bank();
        let candidates = ["a", "b", "a", "c", "d", "unknown"].map(String::from);
        let draw = bank.draw(&candidates, &["c".into()], 8, 42);
        assert_eq!(draw, bank.draw(&candidates, &["c".into()], 8, 42));
        assert_eq!(draw.first().map(String::as_str), Some("c"));
        assert_eq!(draw.len(), 3);
    }
    #[test]
    fn grades_choices_and_normalized_blanks() {
        let bank = test_bank();
        assert_eq!(bank.item("a").and_then(|item| item.grade("0")), Some(false));
        assert_eq!(
            bank.item("b").and_then(|item| item.grade(" − 2 ")),
            Some(true)
        );
        assert_eq!(bank.item("c").and_then(|item| item.grade("answer")), None);
    }
}
