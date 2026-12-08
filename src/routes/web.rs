use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

use crate::http::handlers::{chit_shuffles, chits, opened_chits};

pub fn routes(route: &mut Router) {
    route.get("/", chits::index);
    route.post("/chits/{chit}/open", opened_chits::store);
    route.post("/chit-shuffles", chit_shuffles::store);

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
