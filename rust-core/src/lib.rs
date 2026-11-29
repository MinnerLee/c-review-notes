use std::cell::RefCell;

thread_local! {
    // The browser writes UTF-8 or reads a permutation through WebAssembly memory.
    static EXCHANGE: RefCell<Vec<u8>> = const { RefCell::new(Vec::new()) };
}

#[unsafe(no_mangle)]
pub extern "C" fn prepare_exchange(length: usize) -> *mut u8 {
    EXCHANGE.with_borrow_mut(|bytes| {
        bytes.resize(length, 0);
        bytes.as_mut_ptr()
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn matches_answer(response_len: usize, normalize: bool) -> bool {
    EXCHANGE.with_borrow(|bytes| {
        let Some((response, expected)) = bytes.split_at_checked(response_len) else {
            return false;
        };
        if !normalize {
            return response == expected;
        }
        let (Ok(response), Ok(expected)) =
            (std::str::from_utf8(response), std::str::from_utf8(expected))
        else {
            return false;
        };
        grading_chars(response).eq(grading_chars(expected))
    })
}

fn grading_chars(value: &str) -> impl Iterator<Item = char> + '_ {
    value.chars().map(|c| if c == '−' { '-' } else { c })
}

fn next_random(seed: &mut u64) -> u64 {
    *seed = seed.wrapping_add(0x9e37_79b9_7f4a_7c15);
    let mixed = (*seed ^ (*seed >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
    let mixed = (mixed ^ (mixed >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
    mixed ^ (mixed >> 31)
}

#[unsafe(no_mangle)]
pub extern "C" fn shuffled_indices(length: u32, low_seed: u32, high_seed: u32) -> *const u8 {
    let mut seed = (u64::from(high_seed) << 32) | u64::from(low_seed);
    let mut indices: Vec<_> = (0..length).collect();
    for i in 0..length {
        let random = next_random(&mut seed) >> 32;
        let offset = (random * u64::from(length - i)) >> 32;
        indices.swap(i as usize, i as usize + offset as usize);
    }
    EXCHANGE.with_borrow_mut(|bytes| {
        bytes.clear();
        bytes.extend(indices.into_iter().flat_map(u32::to_le_bytes));
        bytes.as_ptr()
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn compare(response: &str, expected: &str, normalize: bool) -> bool {
        EXCHANGE.with_borrow_mut(|bytes| {
            bytes.clear();
            bytes.extend_from_slice(response.as_bytes());
            bytes.extend_from_slice(expected.as_bytes());
        });
        matches_answer(response.len(), normalize)
    }

    #[test]
    fn checks_exact_choices_and_normalized_blanks() {
        assert!(compare("2", "2", false));
        assert!(!compare(" 2", "2", false));
        assert!(compare("−12", "-12", true));
        assert!(!compare("1\n2", "12", true));
    }

    #[test]
    fn shuffle_produces_a_permutation() {
        shuffled_indices(64, 47, 29);
        EXCHANGE.with_borrow(|bytes| {
            let mut indices: Vec<_> = bytes
                .chunks_exact(4)
                .map(|chunk| u32::from_le_bytes(chunk.try_into().unwrap()))
                .collect();
            assert_ne!(indices, (0..64).collect::<Vec<_>>());
            indices.sort_unstable();
            assert_eq!(indices, (0..64).collect::<Vec<_>>());
        });
    }
}
