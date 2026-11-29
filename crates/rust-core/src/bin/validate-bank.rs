use c_review_core::{Bank, Item};
use std::error::Error;
use std::io;

fn main() -> Result<(), Box<dyn Error>> {
    let items: Vec<Item> = serde_json::from_reader(io::stdin().lock())?;
    let count = items.len();
    if count == 0 {
        return Err("Empty question bank".into());
    }
    Bank::new(items)?;
    println!("Validated {count} questions in Rust.");
    Ok(())
}
