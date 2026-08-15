import { useState, useEffect } from "react";
import { DiscAlbum, Trash2 } from "lucide-react";
import { supabase } from "./supabaseClient";

function App() {
  const [task, setTask] = useState("");
  const [todos, setTodos] = useState([]);
  useEffect(() => {
    fetchTodos();
  }, []);

  const [filter, setfilter] = useState("all")

  async function addTodo() {
    if (task.trim() === "") {
    return;
  }
  const { data, error } = await supabase
  .from("todos")
  .insert([
    {
      text: task,
      completed: false
    },
  ])
  .select();
  if (error) {
    console.error("Error adding todo:", error);
    return; 
  }
  setTodos([...todos, data[0]])
  setTask("");
  setfilter("all");
}
async function deleteTodo(id) {
  const { error } = await supabase
  .from("todos")
  .delete()
  .eq("id", id);
  if (error) {
    console.error("Error deleting todo: , error")
    return;
  }
  setTodos(todos.filter((todo) => todo.id !== id))
}

async function clearAll() {
  const { error } = await supabase
  .from("todos")
  .delete()
  .neq("id" , 0);

  if (error) {
    console.error("Error clearing todos:", error);
    return;
  }
  setTodos([])
}
async function toggleComplete(id) {
  const todo = todos.find((todo) => todo.id === id);

  const { error } = await supabase
    .from("todos")
    .update({
      completed: !todo.completed,
    })
    .eq("id", id);

  if (error) {
    console.error("Error updating todo:", error);
    return;
  }

  setTodos(
    todos.map((todo) =>
      todo.id === id
        ? { ...todo, completed: !todo.completed }
        : todo
    )
  );
}
async function fetchTodos() {
  const { data, error } = await supabase
    .from("todos")
    .select("*");

  console.log("DATA:", data);
  console.log("ERROR:", error);

  if (error) {
    console.error("Error fetching todos:", error);
    return;
  }

  setTodos(data);
}


const filteredTodos = todos.filter((todo) => {
  if (filter === "pending") {
    return !todo.completed;  
  }
  if (filter === "completed") {
    return todo.completed;  
  }
  return true;
});

const remainingTodos = todos.filter((todo) => !todo.completed).length;
  return (
    <div className="min-h-screen bg-slate-900 flex justify-center items-center">
      <div className="w-full max-w-[500px] mx-4 bg-slate-800 p-6 rounded-xl">
        <h1 className="text-3xl font-bold text-center text-white mb-6">
          Todo App
        </h1>
        <div className="flex gap-3">
          <input 
          type="text" 
          placeholder="Enter a Task..."
          value={task}
          onChange={(e) => setTask(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              addTodo()
            }
          }}
          className="flex-1 px-4 py-2 rounded-lg outline-none border border-gray-500 bg-slate-700 text-white"
          />
  
          <button
          onClick={addTodo}
          className="bg-blue-600 px-5 py-2 rounded-lg text-white font-semibold shadow-md hover:bg-blue-500 hover:shadow-lg active:scale-95 transition-all duration-200 cursor-pointer">
            Add
          </button>
        </div>
        <div className="flex gap-2 mt-5">
          <button
          onClick={() => setfilter("all")}
          className={`flex-1 py-2 rounded-lg font-semibold transition duration-200 cursor-pointer active:scale-95 ${
            filter === "all"
            ? "bg-violet-600 text-white shadow-lg"
            : "bg-slate-700 text-gray-300 hover:bg-slate-600"
          }`}
          
          >  All
          </button>

          <button
          onClick={() => setfilter("pending")}
          className={`flex-1 py-2 rounded-lg font-semibold transition duration-200 cursor-pointer active:scale-95 ${
            filter === "pending"
            ? "bg-yellow-500 text-black shadow-lg"
            : "bg-slate-700 text-gray-300 hover:bg-slate-600"
          } `}
          >  Pending
          </button>

          <button
          onClick={() => setfilter("completed")}
          className={`flex-1 py-2 rounded-lg font-semibold transition duration-200 cursor-pointer active:scale-95 ${
            filter === "completed"
            ? "bg-green-600 text-white shadow-lg"
            : "bg-slate-700 text-gray-300 hover:bg-slate-600" 
            }`}
          >  Completed
          </button>

        </div>
        <div className="mt-5 space-y-3 h-[300px] overflow-y-auto pr-2">

          {filteredTodos.length === 0 ? (
            <div className="text-center text-gray-400 py-10"> 
            <h2 className="text-xl font-semibold">
              {filter === "all"
              ? "No Tasks Yet!!!"
              : filter === "pending"
              ? "No Pending Tasks"
              : "No Completed Tasks"
            }
            </h2>
            <p className="mt-2 text-sm">
              {filter === "all"
              ? "Add a tasks to get started."
              : filter === "pending"
              
            }
            </p>

            </div>
            
          ) : (
          filteredTodos.map((todo) => (
            <div
            key={todo.id}
            className="flex justify-between items-center bg-slate-700 p-3 rounded-lg border border-slate-600/50 hover:bg-slate-600 transition duration-200">
          <div className="flex items-center gap-3">
        <input type="checkbox"
        checked={todo.completed}
        onChange={() => toggleComplete(todo.id)}
        className="w-5 h-5 accent-green-500 cursor-pointer"
        
        />
        <p
        className={`break-words ${
          todo.completed
          ? "line-through !text-gray-400"
          : "text-white"
          }`}
          >
            {todo.text}
            </p>
        
      </div>
      <button 
      onClick={() => deleteTodo(todo.id)}
      className="text-red-400 hover:text-red-300 hover:bg-red-500/10 p-2 rounded-lg transition duration-200 cursor-pointer active:scale-90">
        <Trash2 size={20} />
        </button>
      </div>
    ))
  )}
    </div>
    <div className="mt-4 flex justify-between items-center text-sm">
  
  <div className="text-gray-400">
    {todos.length === 0
      ? "No tasks yet"
      : remainingTodos === 0
      ? "All Tasks Completed "
      : `${remainingTodos} ${
          remainingTodos === 1 ? "Task" : "Tasks"
        } Remaining`}
  </div>
  {todos.length > 0 && (
  <button
    onClick={clearAll}
    className="text-red-400 hover:text-red-300 transition cursor-pointer"
  >
    Clear All
  </button>
)}
      </div>
      </div>
    </div>
  );
}

export default App;