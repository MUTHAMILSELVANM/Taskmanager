import { useState, useEffect } from 'react'
import Calendar from 'react-calendar'
import 'react-calendar/dist/Calendar.css'
import { format, isToday, isSameDay } from 'date-fns'
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Check, 
  X, 
  Calendar as CalendarIcon,
  Bell,
  CheckCircle2,
  Circle
} from 'lucide-react'
import './App.css'

function App() {
  const [tasks, setTasks] = useState([])
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [showCalendar, setShowCalendar] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: new Date(),
    priority: 'medium',
    completed: false
  })

  useEffect(() => {
    const saved = localStorage.getItem('tasks')
    if (saved) {
      setTasks(JSON.parse(saved).map(task => ({
        ...task,
        dueDate: new Date(task.dueDate)
      })))
    }
    requestNotificationPermission()
  }, [])

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks))
    checkNotifications()
  }, [tasks])

  const requestNotificationPermission = () => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }

  const checkNotifications = () => {
    if ('Notification' in window && Notification.permission === 'granted') {
      tasks.forEach(task => {
        if (!task.completed && isToday(task.dueDate)) {
          const notified = localStorage.getItem(`notified-${task.id}`)
          if (!notified) {
            new Notification('Task Due Today!', {
              body: task.title,
              icon: '🔔'
            })
            localStorage.setItem(`notified-${task.id}`, 'true')
          }
        }
      })
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (editingTask) {
      setTasks(tasks.map(task => 
        task.id === editingTask.id ? { ...formData, id: task.id } : task
      ))
      setEditingTask(null)
    } else {
      setTasks([...tasks, { ...formData, id: Date.now() }])
    }
    resetForm()
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      dueDate: new Date(),
      priority: 'medium',
      completed: false
    })
    setShowForm(false)
  }

  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id))
    localStorage.removeItem(`notified-${id}`)
  }

  const toggleComplete = (id) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ))
  }

  const startEdit = (task) => {
    setEditingTask(task)
    setFormData(task)
    setShowForm(true)
  }

  const getTasksForDate = (date) => {
    return tasks.filter(task => isSameDay(task.dueDate, date))
  }

  const filteredTasks = getTasksForDate(selectedDate)

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return '#ef4444'
      case 'medium': return '#f59e0b'
      case 'low': return '#10b981'
      default: return '#6b7280'
    }
  }

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <div className="header-content">
            <div className="header-title">
              <CalendarIcon size={32} />
              <h1>Task Manager</h1>
            </div>
            <button 
              className="btn btn-primary"
              onClick={() => setShowForm(!showForm)}
            >
              <Plus size={20} />
              New Task
            </button>
          </div>
        </header>

        <div className="main-content">
          <div className="sidebar">
            <div className="calendar-section">
              <div className="section-header">
                <h2>Calendar</h2>
                <button 
                  className="btn-icon"
                  onClick={() => setShowCalendar(!showCalendar)}
                >
                  {showCalendar ? <X size={20} /> : <CalendarIcon size={20} />}
                </button>
              </div>
              {showCalendar && (
                <Calendar
                  onChange={setSelectedDate}
                  value={selectedDate}
                  tileClassName={({ date }) => {
                    const tasksOnDate = getTasksForDate(date)
                    return tasksOnDate.length > 0 ? 'has-tasks' : null
                  }}
                />
              )}
            </div>

            <div className="stats">
              <div className="stat-card">
                <h3>Total Tasks</h3>
                <p className="stat-number">{tasks.length}</p>
              </div>
              <div className="stat-card">
                <h3>Completed</h3>
                <p className="stat-number">{tasks.filter(t => t.completed).length}</p>
              </div>
              <div className="stat-card">
                <h3>Pending</h3>
                <p className="stat-number">{tasks.filter(t => !t.completed).length}</p>
              </div>
            </div>
          </div>

          <div className="content">
            {showForm && (
              <div className="task-form">
                <h2>{editingTask ? 'Edit Task' : 'Create New Task'}</h2>
                <form onSubmit={handleSubmit}>
                  <input
                    type="text"
                    placeholder="Task title"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    required
                    className="input"
                  />
                  <textarea
                    placeholder="Description"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="textarea"
                    rows="3"
                  />
                  <div className="form-row">
                    <input
                      type="date"
                      value={format(formData.dueDate, 'yyyy-MM-dd')}
                      onChange={(e) => setFormData({...formData, dueDate: new Date(e.target.value)})}
                      className="input"
                    />
                    <select
                      value={formData.priority}
                      onChange={(e) => setFormData({...formData, priority: e.target.value})}
                      className="select"
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">
                      <Check size={20} />
                      {editingTask ? 'Update' : 'Create'}
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-secondary"
                      onClick={resetForm}
                    >
                      <X size={20} />
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="tasks-section">
              <h2>Tasks for {format(selectedDate, 'MMMM dd, yyyy')}</h2>
              {filteredTasks.length === 0 ? (
                <div className="empty-state">
                  <CalendarIcon size={64} />
                  <p>No tasks for this date</p>
                  <button 
                    className="btn btn-primary"
                    onClick={() => setShowForm(true)}
                  >
                    Create Task
                  </button>
                </div>
              ) : (
                <div className="tasks-list">
                  {filteredTasks.map(task => (
                    <div 
                      key={task.id} 
                      className={`task-card ${task.completed ? 'completed' : ''}`}
                      style={{ borderLeftColor: getPriorityColor(task.priority) }}
                    >
                      <div className="task-header">
                        <button
                          className="btn-icon"
                          onClick={() => toggleComplete(task.id)}
                        >
                          {task.completed ? 
                            <CheckCircle2 size={24} color="#10b981" /> : 
                            <Circle size={24} color="#6b7280" />
                          }
                        </button>
                        <div className="task-info">
                          <h3>{task.title}</h3>
                          {task.description && <p>{task.description}</p>}
                        </div>
                        <div className="task-actions">
                          <button
                            className="btn-icon"
                            onClick={() => startEdit(task)}
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            className="btn-icon"
                            onClick={() => deleteTask(task.id)}
                          >
                            <Trash2 size={18} color="#ef4444" />
                          </button>
                        </div>
                      </div>
                      <div className="task-meta">
                        <span 
                          className="priority-badge"
                          style={{ backgroundColor: getPriorityColor(task.priority) }}
                        >
                          {task.priority}
                        </span>
                        {isToday(task.dueDate) && (
                          <span className="today-badge">
                            <Bell size={14} />
                            Due Today
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
