use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("chits", |table| {
            table.id();
            table.string("name");
            table.integer("chit_number").unique();
            table.boolean("is_opened").default(false);
            table.timestamp("opened_at").nullable();
            table.timestamps();
        })
        .await
}
