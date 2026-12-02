use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::Sometimes;

use crate::models::Todo;

#[laravel::input(fills = Todo)]
#[validate(anyone)]
pub struct StoreTodo {
    #[validate(required, max_length(255))]
    pub title: String,
}

#[laravel::input(fills = Todo)]
#[validate(anyone)]
pub struct UpdateTodo {
    #[validate(required, max_length(255))]
    pub title: Sometimes<String>,
    pub notes: Sometimes<Option<String>>,
    pub completed: Sometimes<bool>,
}

pub async fn index() -> laravel::Result<Page> {
    let todos = Todo::query().order_by(Todo::id.desc()).get().await?;

    Ok(inertia::render("Todos/Index", props! { todos }))
}

pub async fn show(todo: Todo) -> Page {
    inertia::render("Todos/Show", props! { todo })
}

pub async fn store(Valid(input): Valid<StoreTodo>) -> laravel::Result<Redirect> {
    create!(Todo { ..input }).await?;

    Ok(redirect!(index))
}

pub async fn update(mut todo: Todo, Valid(input): Valid<UpdateTodo>) -> laravel::Result<Redirect> {
    update!(todo { ..input }).await?;

    Ok(Redirect::back())
}

pub async fn destroy(todo: Todo) -> laravel::Result<Redirect> {
    todo.delete().await?;

    Ok(redirect!(index))
}
