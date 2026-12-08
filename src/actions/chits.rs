use std::collections::hash_map::RandomState;
use std::hash::BuildHasher;

use laravel::db;
use laravel::model::update;

use crate::models::Chit;

pub const DEFAULT_PARTICIPANTS: &[&str] = &[
    "Ramya Rajendran",
    "Rahul Sonawane",
    "Basudeb Pal",
    "Sowmya Prabhu",
    "Vinitha Rajendran",
    "Amita Jayesh Gohil",
    "Yash Kumar",
    "Rohan Gajmoti",
    "Richa Pillai",
    "Himanshu Singh",
    "Sudip Kumar Das",
    "Khushbu varma",
    "Sanjay Kumar",
    "Yohant Chandran",
    "Arman Usmani",
    "Abhimanyu Chaturvedi",
    "Mitali Singh",
    "Prathamesh Vaze",
    "Payal Chaturvedi",
    "Aryan Kamble",
    "Aadya Chaturvedi",
    "Prateek Yadav",
    "Divya Shree.S",
    "Siddhant Gupta",
    "Tushar Sharma",
    "Krishnamoorthy",
    "Hema Latha",
];

pub async fn ensure_seeded() -> laravel::Result<()> {
    if Chit::query().count().await? > 0 {
        return Ok(());
    }

    let numbers = shuffle_numbers(DEFAULT_PARTICIPANTS.len());
    let now = laravel::now();

    db::transaction(async |tx| {
        for (&name, &number) in DEFAULT_PARTICIPANTS.iter().zip(&numbers) {
            db::query!(
                tx,
                "INSERT INTO chits (name, chit_number, is_opened, opened_at, created_at, updated_at)
                 VALUES ({name}, {number}, false, NULL, {now}, {now})"
            )
            .insert()
            .await?;
        }

        Ok(())
    })
    .await
}

pub async fn shuffle_all() -> laravel::Result<()> {
    let chits = Chit::query().order_by(Chit::id.asc()).get().await?;
    if chits.is_empty() {
        return ensure_seeded().await;
    }

    let numbers = shuffle_numbers(chits.len());
    let now = laravel::now();

    db::transaction(async |tx| {
        for (index, chit) in chits.iter().enumerate() {
            let temp_number = -(index as i32 + 1);
            let id = chit.id;

            db::query!(
                tx,
                "UPDATE chits SET chit_number = {temp_number} WHERE id = {id}"
            )
            .update()
            .await?;
        }

        for (chit, &number) in chits.iter().zip(&numbers) {
            let id = chit.id;

            db::query!(
                tx,
                "UPDATE chits
                 SET chit_number = {number}, is_opened = false, opened_at = NULL, updated_at = {now}
                 WHERE id = {id}"
            )
            .update()
            .await?;
        }

        Ok(())
    })
    .await
}

pub async fn open(mut chit: Chit) -> laravel::Result<Chit> {
    if !chit.is_opened {
        update!(chit {
            is_opened: true,
            opened_at: Some(laravel::now()),
        })
        .await?;
    }

    Ok(chit)
}

fn shuffle_numbers(count: usize) -> Vec<i32> {
    let mut numbers: Vec<i32> = (1..=count as i32).collect();

    for i in (1..numbers.len()).rev() {
        let j = (RandomState::new().hash_one(i) as usize) % (i + 1);
        numbers.swap(i, j);
    }

    numbers
}
