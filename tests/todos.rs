use app::models::Todo;
use laravel::testing::prelude::*;

#[laravel::test]
async fn todos_index_renders_existing_todos(app: Application) {
    let _first = Todo::factory().create().await.unwrap();
    let _second = Todo::factory().completed().create().await.unwrap();

    let response = app.get("/").await;
    response.assert_ok();
    response
        .assert_inertia()
        .component("Todos/Index")
        .has("todos");
}

#[laravel::test]
async fn a_todo_can_be_created(app: Application) {
    app.post("/todos")
        .form(&[("title", "Buy milk")])
        .await
        .assert_redirect();

    let todos = Todo::all().await.unwrap();
    assert_eq!(todos.len(), 1);
    assert_eq!(todos[0].title, "Buy milk");
    assert!(!todos[0].completed);
}

#[laravel::test]
async fn creating_a_todo_requires_a_title(app: Application) {
    app.post("/todos")
        .form(&[("title", "")])
        .await
        .assert_invalid(&["title"]);

    assert_eq!(Todo::query().count().await.unwrap(), 0);
}

#[laravel::test]
async fn a_todo_can_be_toggled_and_renamed(app: Application) {
    let todo = Todo::factory().create().await.unwrap();

    app.patch(format!("/todos/{}", todo.id))
        .json(&serde_json::json!({ "completed": true }))
        .await
        .assert_redirect();

    let updated = Todo::find(todo.id).await.unwrap().unwrap();
    assert!(updated.completed);

    app.patch(format!("/todos/{}", todo.id))
        .json(&serde_json::json!({ "title": "Updated title" }))
        .await
        .assert_redirect();

    let renamed = Todo::find(todo.id).await.unwrap().unwrap();
    assert_eq!(renamed.title, "Updated title");
    assert!(renamed.completed);
}

#[laravel::test]
async fn a_todo_detail_page_renders_and_saves_markdown_notes(app: Application) {
    let todo = Todo::factory().create().await.unwrap();

    let response = app.get(format!("/todos/{}", todo.id)).await;
    response.assert_ok();
    response
        .assert_inertia()
        .component("Todos/Show")
        .has("todo");

    app.patch(format!("/todos/{}", todo.id))
        .json(&serde_json::json!({ "notes": "# Plan\n\n- [x] Ship Markdown page" }))
        .await
        .assert_redirect();

    let updated = Todo::find(todo.id).await.unwrap().unwrap();
    assert_eq!(
        updated.notes.as_deref(),
        Some("# Plan\n\n- [x] Ship Markdown page")
    );
}

#[laravel::test]
async fn a_todo_can_be_deleted(app: Application) {
    let todo = Todo::factory().create().await.unwrap();

    app.delete(format!("/todos/{}", todo.id))
        .await
        .assert_redirect();

    assert!(Todo::find(todo.id).await.unwrap().is_none());
}
