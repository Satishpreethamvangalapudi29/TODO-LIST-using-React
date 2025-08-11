import { useEffect, useState } from 'react';
import './App.css';

function App() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [todos, setTodos] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [editId, setEditId] = useState(null);

  const fetchTodos = () => {
    fetch('http://localhost:3000/todo')
      .then((res) => res.json())
      .then((data) => setTodos(data))
      .catch(() => setError('Failed to load todos'));
  };

  const handleSubmit = () => {
    setError('');
    if (title.trim() && description.trim()) {
      const method = editId ? 'PUT' : 'POST';
      const url = editId
        ? `http://localhost:3000/todo/${editId}`
        : 'http://localhost:3000/todo';

      fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description }),
      })
        .then(async (res) => {
          if (res.ok) {
            setTitle('');
            setDescription('');
            setEditId(null);
            setMessage(editId ? 'Successfully updated!' : 'Successfully added!');
            setTimeout(() => setMessage(''), 2000);
            fetchTodos();
          } else {
            const errText = await res.text();
            setError(`${editId ? 'Update' : 'Create'} failed: ${errText}`);
          }
        })
        .catch((err) =>
          setError(`${editId ? 'Update' : 'Create'} failed: ${err.message}`)
        );
    } else {
      setError('Title and description are required');
    }
  };

  const deleteTodo = (id) => {
    fetch(`http://localhost:3000/todo/${id}`, { method: 'DELETE' })
      .then(async (res) => {
        if (res.ok) {
          fetchTodos();
          setMessage('Deleted successfully!');
          setTimeout(() => setMessage(''), 2000);
        } else {
          const errText = await res.text();
          setError(`Delete failed: ${errText}`);
        }
      })
      .catch((err) => setError(`Delete failed: ${err.message}`));
  };

  const handleEdit = (item) => {
    setEditId(item._id);
    setTitle(item.title);
    setDescription(item.description);
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  return (
    <>
      <div className="App">
        <h2>TODO PROJECT</h2>
      </div>

      <div className="row container-sm p-4">
        <div className="form-group d-flex gap-3">
          <input
            className="form-control"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            type="text"
          />
          <input
            className="form-control"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            type="text"
          />
          <button className="btn btn-secondary" onClick={handleSubmit}>
            {editId !== null ? 'Update' : 'Submit'}
          </button>
          {editId !== null && (
            <button
              className="btn btn-warning"
              onClick={() => {
                setEditId(null);
                setTitle('');
                setDescription('');
                setError('');
                setMessage('');
              }}
            >
              Cancel
            </button>
          )}
        </div>
        {message && <p className="text-success">{message}</p>}
        {error && <p className="text-danger">{error}</p>}
      </div>

      <div className="row mt-3">
        <ul className="list-group">
          {todos.map((item) => (
            <li
              key={item._id}
              className="list-group-item d-flex justify-content-between"
            >
              {editId === item._id ? (
                <div className="d-flex flex-column w-75">
                  <input
                    className="form-control mb-2"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Edit title"
                  />
                  <input
                    className="form-control mb-2"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Edit description"
                  />
                </div>
              ) : (
                <div className="d-flex flex-column">
                  <span>
                    <strong>{item.title}</strong>
                  </span>
                  <span>{item.description}</span>
                </div>
              )}
              <div className="d-flex gap-2 align-items-start">
                <button
                  className="btn btn-success"
                  onClick={() => handleEdit(item)}
                  disabled={editId === item._id}
                >
                  Edit
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => deleteTodo(item._id)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

export default App;
