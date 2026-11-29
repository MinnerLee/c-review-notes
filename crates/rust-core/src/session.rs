use crate::bank::{Bank, Kind};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};

#[derive(Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Session {
    pub ids: Vec<String>,
    pub active: usize,
    pub mock: bool,
    pub started: u64,
    pub deadline: Option<u64>,
    pub finished: Option<u64>,
    pub responses: BTreeMap<String, String>,
    #[serde(default)]
    normalized_responses: BTreeMap<String, String>,
    pub drafts: BTreeMap<String, String>,
    pub unsure: BTreeSet<String>,
    pub checked: BTreeSet<String>,
    self_grades: BTreeMap<String, bool>,
}

#[derive(Deserialize)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum Action {
    Navigate {
        index: usize,
    },
    Answer {
        value: String,
        normalized: Option<String>,
    },
    Draft {
        value: String,
    },
    Unsure,
    Check,
    Submit,
    SelfGrade {
        correct: bool,
    },
    Tick,
}

#[derive(Default, Serialize)]
pub struct Count {
    pub total: usize,
    pub correct: usize,
    pub graded: usize,
    pub answered: usize,
    pub points: u64,
    pub graded_points: u64,
}

#[derive(Serialize)]
pub struct View {
    snapshot: Session,
    results: BTreeMap<String, bool>,
    by_type: BTreeMap<Kind, Count>,
    total: Count,
}

impl Session {
    pub fn new(
        bank: &Bank,
        ids: Vec<String>,
        mock: bool,
        seconds: u32,
        now: u64,
    ) -> Result<Self, String> {
        let mut seen = BTreeSet::new();
        let ids: Vec<_> = ids
            .into_iter()
            .filter(|id| bank.usable(id) && seen.insert(id.clone()))
            .collect();
        if ids.is_empty() {
            return Err("No available questions".into());
        }
        Ok(Self {
            ids,
            active: 0,
            mock,
            started: now,
            deadline: (seconds > 0).then(|| now.saturating_add(u64::from(seconds) * 1000)),
            finished: None,
            responses: BTreeMap::new(),
            normalized_responses: BTreeMap::new(),
            drafts: BTreeMap::new(),
            unsure: BTreeSet::new(),
            checked: BTreeSet::new(),
            self_grades: BTreeMap::new(),
        })
    }

    pub fn validate(&mut self, bank: &Bank) -> Result<(), String> {
        let previous = self.ids.get(self.active).cloned();
        let mut known = BTreeSet::new();
        self.ids
            .retain(|id| bank.usable(id) && known.insert(id.clone()));
        if self.ids.is_empty() {
            return Err("No available saved questions".into());
        }
        self.active = previous
            .and_then(|id| self.ids.iter().position(|item| item == &id))
            .unwrap_or(0);
        self.responses.retain(|id, _| known.contains(id));
        self.normalized_responses.retain(|id, _| known.contains(id));
        self.drafts.retain(|id, _| known.contains(id));
        self.unsure.retain(|id| known.contains(id));
        self.checked.retain(|id| known.contains(id));
        self.self_grades.retain(|id, _| known.contains(id));
        Ok(())
    }

    pub fn advance(&mut self, now: u64) {
        if self.finished.is_none() && self.deadline.is_some_and(|deadline| now >= deadline) {
            self.finished = self.deadline;
        }
    }

    pub fn apply(&mut self, bank: &Bank, action: Action, now: u64) {
        self.advance(now);
        if let Action::Navigate { index } = action {
            if index < self.ids.len() {
                self.active = index;
            }
            return;
        }
        let Some(id) = self.ids.get(self.active).cloned() else {
            return;
        };
        let Some(item) = bank.item(&id) else {
            return;
        };
        match action {
            Action::Answer { value, normalized } if self.finished.is_none() => {
                if let Some(normalized) = normalized {
                    self.normalized_responses.insert(id.clone(), normalized);
                } else {
                    self.normalized_responses.remove(&id);
                }
                self.responses.insert(id.clone(), value);
                self.checked.remove(&id);
                self.self_grades.remove(&id);
            }
            Action::Draft { value } if self.finished.is_none() => {
                self.drafts.insert(id, value);
            }
            Action::Unsure => {
                if !self.unsure.remove(&id) {
                    self.unsure.insert(id);
                }
            }
            Action::Check if !self.mock || self.finished.is_some() => {
                self.checked.insert(id);
            }
            Action::Submit if self.finished.is_none() => {
                self.finished = Some(now);
            }
            Action::SelfGrade { correct }
                if item.answers.is_empty()
                    && (self.finished.is_some() || (!self.mock && self.checked.contains(&id))) =>
            {
                self.self_grades.insert(id, correct);
            }
            _ => {}
        }
    }

    pub fn view(&self, bank: &Bank) -> View {
        let mut results = BTreeMap::new();
        let mut by_type = BTreeMap::<Kind, Count>::new();
        let mut total = Count::default();
        for id in &self.ids {
            let Some(item) = bank.item(id) else {
                continue;
            };
            let response = self.responses.get(id).map(String::as_str).unwrap_or("");
            let normalized = self
                .normalized_responses
                .get(id)
                .map_or(response, String::as_str);
            let revealed = self.finished.is_some() || (!self.mock && self.checked.contains(id));
            let grade = revealed
                .then(|| {
                    item.grade(normalized)
                        .or_else(|| self.self_grades.get(id).copied())
                        .or_else(|| {
                            (self.finished.is_some() && !item.answers.is_empty()).then_some(false)
                        })
                })
                .flatten();
            if let Some(correct) = grade {
                results.insert(id.clone(), correct);
            }
            for count in [by_type.entry(item.kind).or_default(), &mut total] {
                count.total += 1;
                count.answered += usize::from(!response.trim().is_empty());
                count.graded += usize::from(grade.is_some());
                count.correct += usize::from(grade == Some(true));
                count.points += if grade == Some(true) {
                    u64::from(item.points)
                } else {
                    0
                };
                count.graded_points += if grade.is_some() {
                    u64::from(item.points)
                } else {
                    0
                };
            }
        }
        View {
            snapshot: self.clone(),
            results,
            by_type,
            total,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::bank::test_bank;

    #[test]
    fn mock_hides_results_and_timer_submits() {
        let bank = test_bank();
        let mut session =
            Session::new(&bank, bank.paper("p"), true, 3, 100).expect("valid session");
        session.apply(
            &bank,
            Action::Answer {
                value: "1".into(),
                normalized: None,
            },
            100,
        );
        session.apply(&bank, Action::Check, 200);
        assert!(session.view(&bank).results.is_empty());
        session.apply(&bank, Action::Tick, 3100);
        let view = session.view(&bank);
        assert_eq!(view.total.correct, 1);
        assert_eq!(view.total.graded, 2);
        assert_eq!(view.results.get("b"), Some(&false));
        assert_eq!(session.finished, Some(3100));
    }

    #[test]
    fn practice_edits_clear_grades_and_written_self_grades() {
        let bank = test_bank();
        let mut session =
            Session::new(&bank, vec!["b".into(), "c".into()], false, 0, 5).expect("valid session");
        session.apply(
            &bank,
            Action::Answer {
                value: "−2".into(),
                normalized: None,
            },
            6,
        );
        session.apply(&bank, Action::Check, 7);
        assert_eq!(session.view(&bank).results.get("b"), Some(&true));
        session.apply(
            &bank,
            Action::Answer {
                value: "2".into(),
                normalized: None,
            },
            8,
        );
        assert!(session.view(&bank).results.is_empty());
        session.apply(&bank, Action::Navigate { index: 1 }, 9);
        session.apply(&bank, Action::Check, 10);
        session.apply(&bank, Action::SelfGrade { correct: false }, 11);
        assert_eq!(session.view(&bank).results.get("c"), Some(&false));
    }

    #[test]
    fn restores_a_session_and_removes_unavailable_questions() {
        let bank = test_bank();
        let mut session =
            Session::new(&bank, bank.paper("p"), true, 5, 100).expect("valid session");
        session.ids.insert(0, "deleted".into());
        session.active = 2;
        session.responses.insert("b".into(), "－２".into());
        session.normalized_responses.insert("b".into(), "-2".into());
        session.drafts.insert("b".into(), "草稿".into());
        session.unsure.insert("b".into());
        session.validate(&bank).expect("known questions remain");
        assert_eq!(session.ids, ["a", "b", "c"]);
        assert_eq!(session.active, 1);
        assert_eq!(session.responses.get("b").map(String::as_str), Some("－２"));
        assert_eq!(session.drafts.get("b").map(String::as_str), Some("草稿"));
        assert!(session.unsure.contains("b"));
        session.advance(5100);
        assert_eq!(session.view(&bank).results.get("b"), Some(&true));
    }
}
