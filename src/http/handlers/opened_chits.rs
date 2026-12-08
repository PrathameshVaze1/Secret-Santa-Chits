use laravel::inertia;
use laravel::prelude::*;
use serde::Serialize;

use crate::actions;
use crate::models::Chit;

#[derive(Serialize)]
struct OpenedChitFlash {
    id: u64,
    chit_number: i32,
    name: String,
}

pub async fn store(chit: Chit) -> laravel::Result<Redirect> {
    let chit = actions::chits::open(chit).await?;

    inertia::flash(
        "opened_chit",
        OpenedChitFlash {
            id: chit.id,
            chit_number: chit.chit_number,
            name: chit.name,
        },
    )?;

    Ok(Redirect::back())
}
