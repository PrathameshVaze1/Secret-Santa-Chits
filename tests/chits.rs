use std::collections::HashSet;

use app::actions::chits::DEFAULT_PARTICIPANTS;
use app::models::Chit;
use laravel::testing::prelude::*;

#[laravel::test]
async fn home_page_seeds_27_folded_chits_with_unique_random_numbers(app: Application) {
    let page = app.get("/").await.assert_inertia();

    page.component("Chits/Index")
        .equals("total_count", 27)
        .equals("opened_count", 0)
        .has_count("chits", 27)
        .each("chits", |chit| {
            chit.has("id")
                .has("chit_number")
                .equals("is_opened", false)
                .equals("name", serde_json::Value::Null)
        });

    let chits = Chit::query().get().await.unwrap();
    assert_eq!(chits.len(), DEFAULT_PARTICIPANTS.len());

    let numbers: HashSet<i32> = chits.iter().map(|chit| chit.chit_number).collect();
    let expected: HashSet<i32> = (1..=27).collect();
    assert_eq!(numbers, expected);

    let names: HashSet<String> = chits.into_iter().map(|chit| chit.name).collect();
    let expected_names: HashSet<String> =
        DEFAULT_PARTICIPANTS.iter().map(|name| (*name).to_string()).collect();
    assert_eq!(names, expected_names);
}

#[laravel::test]
async fn opening_a_chit_reveals_its_name_and_persists_state(app: Application) {
    app.get("/").await.assert_ok();

    let target = Chit::query()
        .filter(Chit::chit_number.eq(1))
        .first()
        .await
        .unwrap()
        .expect("chit #1 should exist");

    let page = app
        .post(format!("/chits/{}/open", target.id))
        .from("/")
        .follow_redirects()
        .await
        .assert_inertia();

    page.flash("opened_chit.id", target.id)
        .flash("opened_chit.chit_number", 1)
        .flash("opened_chit.name", target.name.clone())
        .equals("opened_count", 1)
        .first("chits", |chit| {
            chit.equals("id", target.id)
                .equals("chit_number", 1)
                .equals("is_opened", true)
                .equals("name", target.name.clone())
        });
}

#[laravel::test]
async fn reshuffling_chits_resets_opened_state_and_assigns_unique_numbers(app: Application) {
    app.get("/").await.assert_ok();

    let first = Chit::query().first().await.unwrap().expect("chit should exist");
    app.post(format!("/chits/{}/open", first.id))
        .from("/")
        .await
        .assert_redirect_back();

    let page = app
        .post("/chit-shuffles")
        .from("/")
        .follow_redirects()
        .await
        .assert_inertia();

    page.flash("toast", "All chits have been reshuffled and folded!")
        .equals("opened_count", 0)
        .each("chits", |chit| {
            chit.equals("is_opened", false)
                .equals("name", serde_json::Value::Null)
                .etc()
        });

    let chits = Chit::query().get().await.unwrap();
    let numbers: HashSet<i32> = chits.iter().map(|chit| chit.chit_number).collect();
    let expected: HashSet<i32> = (1..=27).collect();
    assert_eq!(numbers, expected);
}
