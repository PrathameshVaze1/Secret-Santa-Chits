use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

#[model]
pub struct Chit {
    pub id: u64,
    pub name: String,
    pub chit_number: i32,
    #[default]
    pub is_opened: bool,
    pub opened_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(Chit)]
pub struct ChitFactory;

impl ChitFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Chit> {
        create!(Chit {
            name: fake.name(),
            chit_number: fake.unique().number(1..=10_000),
            is_opened: false,
            opened_at: None,
        })
    }
}
