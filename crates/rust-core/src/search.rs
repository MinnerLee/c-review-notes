use serde::Deserialize;

#[derive(Deserialize)]
pub struct Entry {
    chapter: String,
    title: String,
    text: String,
}

pub fn find(entries: &[Entry], query: &str, chapter: Option<&str>) -> Vec<usize> {
    let words: Vec<_> = query.split_whitespace().collect();
    if words.is_empty() {
        return Vec::new();
    }
    let mut matches: Vec<_> = entries
        .iter()
        .enumerate()
        .filter(|(_, entry)| {
            chapter.is_none_or(|id| id == entry.chapter)
                && words.iter().all(|word| entry.text.contains(word))
        })
        .collect();
    matches.sort_by_key(|(_, entry)| !entry.title.contains(query));
    matches.into_iter().map(|(index, _)| index).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn title_matches_come_first_and_chapter_scope_applies() {
        let entries = [
            Entry {
                chapter: "a".into(),
                title: "intro".into(),
                text: "learn rust".into(),
            },
            Entry {
                chapter: "b".into(),
                title: "rust".into(),
                text: "rust".into(),
            },
        ];
        assert_eq!(find(&entries, "rust", None), [1, 0]);
        assert_eq!(find(&entries, "rust", Some("a")), [0]);
    }
}
