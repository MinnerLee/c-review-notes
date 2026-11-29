mod bank;
mod search;
mod session;

pub use bank::{Bank, Item};

use serde::{Deserialize, Serialize};
use std::cell::RefCell;

thread_local! {
    static INPUT: RefCell<Vec<u8>> = const { RefCell::new(Vec::new()) };
    static OUTPUT: RefCell<Vec<u8>> = const { RefCell::new(Vec::new()) };
    static BANK: RefCell<Bank> = RefCell::new(Bank::default());
    static SEARCH: RefCell<Vec<search::Entry>> = const { RefCell::new(Vec::new()) };
    static SESSION: RefCell<Option<session::Session>> = const { RefCell::new(None) };
}

#[derive(Deserialize)]
#[serde(tag = "op", rename_all = "snake_case")]
enum Request {
    Load {
        items: Vec<Item>,
    },
    Filter {
        filter: bank::Filter,
    },
    Draw {
        candidates: Vec<String>,
        priority: Vec<String>,
        count: usize,
        seed: u32,
    },
    Paper {
        source: String,
    },
    Route {
        hash: String,
    },
    LoadSearch {
        entries: Vec<search::Entry>,
    },
    Search {
        query: String,
        chapter: Option<String>,
    },
    Start {
        ids: Vec<String>,
        mock: bool,
        seconds: u32,
        now: u64,
    },
    Restore {
        snapshot: session::Session,
        now: u64,
    },
    Change {
        action: session::Action,
        now: u64,
    },
}

#[derive(Serialize)]
#[serde(untagged)]
enum Reply {
    Ids(Vec<String>),
    Indices(Vec<usize>),
    Route { chapter: String, section: String },
    State(Box<session::View>),
    Ok { ok: bool },
    Error { error: String },
}

fn route(hash: &str) -> Reply {
    let mut parts = hash.trim_start_matches('#').split('/');
    let chapter = parts
        .next()
        .filter(|part| !part.is_empty())
        .unwrap_or("home");
    Reply::Route {
        chapter: chapter.into(),
        section: parts.next().unwrap_or_default().into(),
    }
}

fn run(request: Request) -> Result<Reply, String> {
    BANK.with_borrow_mut(|bank| {
        Ok(match request {
            Request::Load { items } => {
                *bank = Bank::new(items)?;
                Reply::Ok { ok: true }
            }
            Request::Filter { filter } => Reply::Ids(bank.filter(&filter)),
            Request::Draw {
                candidates,
                priority,
                count,
                seed,
            } => Reply::Ids(bank.draw(&candidates, &priority, count, seed)),
            Request::Paper { source } => Reply::Ids(bank.paper(&source)),
            Request::Route { hash } => route(&hash),
            Request::LoadSearch { entries } => {
                SEARCH.with_borrow_mut(|index| *index = entries);
                Reply::Ok { ok: true }
            }
            Request::Search { query, chapter } => Reply::Indices(
                SEARCH.with_borrow(|index| search::find(index, &query, chapter.as_deref())),
            ),
            Request::Start {
                ids,
                mock,
                seconds,
                now,
            } => {
                let session = session::Session::new(bank, ids, mock, seconds, now)?;
                let view = session.view(bank);
                SESSION.with_borrow_mut(|current| *current = Some(session));
                Reply::State(Box::new(view))
            }
            Request::Restore { mut snapshot, now } => {
                snapshot.validate(bank)?;
                snapshot.advance(now);
                let view = snapshot.view(bank);
                SESSION.with_borrow_mut(|current| *current = Some(snapshot));
                Reply::State(Box::new(view))
            }
            Request::Change { action, now } => {
                let view = SESSION.with_borrow_mut(|current| {
                    let session = current.as_mut().ok_or("No active session")?;
                    session.apply(bank, action, now);
                    Ok::<_, String>(session.view(bank))
                })?;
                Reply::State(Box::new(view))
            }
        })
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn prepare_exchange(length: usize) -> *mut u8 {
    INPUT.with_borrow_mut(|bytes| {
        bytes.resize(length, 0);
        bytes.as_mut_ptr()
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn dispatch() -> *const u8 {
    let result = INPUT.with_borrow(|bytes| {
        serde_json::from_slice(bytes)
            .map_err(|error| error.to_string())
            .and_then(run)
    });
    let reply = result.unwrap_or_else(|error| Reply::Error { error });
    OUTPUT.with_borrow_mut(|output| {
        *output = serde_json::to_vec(&reply).unwrap_or_default();
        output.as_ptr()
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn reply_length() -> usize {
    OUTPUT.with_borrow(Vec::len)
}
