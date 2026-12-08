use laravel::inertia::{self, Page, props};
use serde::Serialize;

use crate::actions;
use crate::models::Chit;

#[derive(Serialize)]
struct ChitItem {
    id: u64,
    chit_number: i32,
    is_opened: bool,
    name: Option<String>,
}

pub async fn index() -> laravel::Result<Page> {
    actions::chits::ensure_seeded().await?;

    let records = Chit::query().order_by(Chit::chit_number.asc()).get().await?;
    let total_count = records.len();
    let opened_count = records.iter().filter(|chit| chit.is_opened).count();

    let chits: Vec<ChitItem> = records
        .into_iter()
        .map(|chit| ChitItem {
            id: chit.id,
            chit_number: chit.chit_number,
            is_opened: chit.is_opened,
            name: chit.is_opened.then_some(chit.name),
        })
        .collect();

    Ok(inertia::render(
        "Chits/Index",
        props! {
            chits,
            total_count,
            opened_count,
        },
    ))
}
