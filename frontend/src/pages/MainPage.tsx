import {useEffect, useState, type SubmitEvent} from "react";
import type {Todo} from "../types"
import {logout} from "../services/api";
import { createTodo, deleteTodo, getTodos, updateTodo } from "../services/productService";
import { useAuth } from "../context/AuthContext";

function TodoList() {
    const {user} = useAuth();
    const [todos, setTodos] = useState<Todo[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [title, setTitle] = useState("");
    const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
    const [editTitle, setEditTitle] = useState("");

    useEffect(() => {
        refresh();
    }, []);

    const refresh = async () => {
        setLoading(true);
        setError("");
        try {
        setTodos(await getTodos());
        } catch {
        setError("Could not load todos");
        } finally {
        setLoading(false);
        }
    };

    const toggleTodo = async (todo: Todo) => {
    const updated = { ...todo, completed: !todo.completed };
    setTodos(prev => prev.map(t => (t.id === todo.id ? updated : t))); // optimistic
    try {
        await updateTodo(todo.id, updated);
    } catch {
        setTodos(prev => prev.map(t => (t.id === todo.id ? todo : t))); // rollback
        setError("Could not update todo");
    }
    };

    const startEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setEditTitle(todo.title);
    };

    const saveEdit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingTodo || !editTitle.trim()) return;
    const updated = { ...editingTodo, title: editTitle.trim() };
    try {
        await updateTodo(editingTodo.id, updated);
        setTodos(prev => prev.map(t => (t.id === editingTodo.id ? updated : t)));
        setEditingTodo(null);
        setEditTitle("");
    } catch {
        setError("Could not save edit");
    }
    };

    const handleDelete = async (id: number) => {
    try {
        await deleteTodo(id);
        setTodos(prev => prev.filter(t => t.id !== id));
    } catch {
        setError("Could not delete todo");
    }
    };

    const handleSubmit = async(e: SubmitEvent<HTMLFormElement>)=>{
        e.preventDefault();
        if (!user || !title.trim() ) return;
        setLoading(true);
        setError('');
        try {
            const created = await createTodo({
                user_id: user.id,
                title: title.trim(),
                completed: false,
            })
            setTodos(prev => [...prev, created]);
            setTitle("");
        }
        catch{
            setError("Could not create todo")
        }
        finally{
            setLoading(false);
        }
    }

    return (
        <div className="app">
        <div className="header">
            <h1>Todo list</h1>
            <button onClick={logout} className="btn btn-secondary">Logout</button>
        </div>

        {error && <div className="error">Error: {error}</div>}
        {loading && <div className="loading">Loading...</div>}

        <div className="section">
            <h2>Add New Todo</h2>
            <form onSubmit={handleSubmit}>
            <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Enter new title"
                className="input"
            />
            <button className="btn" type="submit">Add Todo</button>
            </form>
        </div>

        <div className="section">
            <h2>All Todos</h2>
            <button onClick={refresh} className="btn refresh-btn">
            Refresh todo list
            </button>
        </div>

        <div className="todos-list">
            {todos.length === 0 ? (
            <p>No todos found</p>
            ) : (
            todos.map(todo => (
                <div
                key={todo.id}
                className={`todo-card ${todo.completed ? "completed" : ""}`}
                >
                {editingTodo?.id === todo.id ? (
                    <form onSubmit={saveEdit} className="edit-form">
                    <input
                        type="text"
                        value={editTitle}
                        onChange={e => setEditTitle(e.target.value)}
                        className="input"
                    />
                    <button type="submit" className="btn btn-small">Save</button>
                    <button
                        type="button"
                        onClick={() => setEditingTodo(null)}
                        className="btn btn-secondary btn-small"
                    >
                        Cancel
                    </button>
                    </form>
                ) : (
                    <>
                    <input
                        type="checkbox"
                        checked={todo.completed}
                        onChange={() => toggleTodo(todo)}
                        className="checkbox"
                    />
                    <div className="todo-content">
                        <span className="todo-id">#{todo.id}</span>
                        <span className="todo-title">{todo.title}</span>
                        <span className="todo-status">
                        {todo.completed ? "✓ Completed" : "Pending"}
                        </span>
                    </div>
                    <div className="todo-actions">
                        <button
                        onClick={() => startEdit(todo)}
                        className="btn btn-small btn-secondary"
                        >
                        Edit
                        </button>
                        <button
                        onClick={() => handleDelete(todo.id)}
                        className="btn btn-small btn-danger"
                        >
                        Delete
                        </button>
                    </div>
                    </>
                )}
                </div>
            ))
            )}
        </div>
        </div>
    );
}

export default TodoList