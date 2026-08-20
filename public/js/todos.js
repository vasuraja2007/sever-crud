const logoutBtn = document.getElementById("logoutButton");
const todoList = document.getElementById("todoList");
const todoForm = document.getElementById("todoForm");
const todoText = document.getElementById("todoText");
async function loadUser() {
  const response = await fetch("/api/auth/me");
  if (!response.ok) {
    window.location.href = "/login.html";
  } else {
    const user = await response.json();
    document.getElementById("greeting").textContent = `Hi ${user.username}`;
  }
}

async function loadTodos() {
  const response = await fetch("/api/todos");
  if (!response.ok) {
    document.getElementById("message").textContent = "sorry cannot load todos";
  }

  const todos = await response.json();
  // console.log(todos);
  todos.forEach((todo) => {
    // console.log(todo.text);

    const li = document.createElement("li");

    const span = document.createElement("span");
    span.className = "todo-text";
    span.textContent = `${todo.text} - ${todo._id}`;

    const buttons = document.createElement("div");
    buttons.className = "todo-buttons";

    const editButton = document.createElement("button");
    editButton.className = "edit-button";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => editTodo(todo._id));

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => deleteTodo(todo._id));

    buttons.appendChild(editButton);
    buttons.appendChild(deleteButton);

    li.appendChild(span);
    li.appendChild(buttons);

    todoList.appendChild(li);
  });
}

todoForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  // console.log(todoText.value)
  const text = todoText.value;

  if (text.trim() === "") {
    document.getElementById("message").className = "error";
    document.getElementById("message").textContent =
      "Please type something first";

    return;
  }

  const response = await fetch("/api/todos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    const data = await response.json();
    document.getElementById("message").className = "error";
    document.getElementById("message").textContent = data.message;
  }

  todoText.value = "";
  todoList.innerHTML = "";
  loadTodos();
});

async function editTodo(id) {
  const newText = prompt("Edit todo");
  if (newText === null) {
    return;
  }
  const response = await fetch("/api/todo/" + id, {
    method: "PUT",
    headers: { "Content-type": "application/json" },
    body: JSON.stringify({ text: newText }),
  });

  todoList.innerHTML = "";
  loadTodos();
}

async function deleteTodo(id) {
  const sure = confirm("Are you sure you want to delete this todo?");
  if (!sure) {
    return;
  }
  const response = await fetch("/api/todo/" + id, {
    method: "DELETE",
  });

  if (!response.ok) {
    const data = await response.json();
    document.getElementById("message").textContent = data.message;
  }

  todoList.innerHTML = "";
  loadTodos();
}

loadTodos();

logoutBtn.addEventListener("click", async function () {
  await fetch("/api/auth/logout", { method: "POST" });
  window.location.href = "./login.html";
});

loadUser();