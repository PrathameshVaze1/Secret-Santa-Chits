use laravel::inertia;
use laravel::prelude::*;

use crate::actions;

pub async fn store() -> laravel::Result<Redirect> {
    actions::chits::shuffle_all().await?;

    inertia::flash("toast", "All chits have been reshuffled and folded!")?;

    Ok(Redirect::back())
}
