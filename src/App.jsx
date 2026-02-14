import { useState, useEffect } from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts"

function App() {

  const [thought, setThought] = useState("")

  const [darkMode, setDarkMode] = useState(() => {
  return localStorage.getItem("brainlog_theme") === "dark"
})


  const [logs, setLogs] = useState(() => {
    const saved = localStorage.getItem("brainlog_entries")
    return saved ? JSON.parse(saved) : []
  })

  useEffect(() => {
    localStorage.setItem("brainlog_entries", JSON.stringify(logs))
  }, [logs])

  useEffect(() => {
  if (darkMode) {
    document.documentElement.classList.add("dark")
    localStorage.setItem("brainlog_theme", "dark")
  } else {
    document.documentElement.classList.remove("dark")
    localStorage.setItem("brainlog_theme", "light")
  }
}, [darkMode])

  // ===============================
  // TAG DETECTION
  // ===============================
  const detectTags = (text) => {
    const lower = text.toLowerCase()
    const tags = []

    if (lower.includes("stress") || lower.includes("tired")) tags.push("Stress")
    if (lower.includes("angry") || lower.includes("frustrated")) tags.push("Anger")
    if (lower.includes("sad") || lower.includes("low")) tags.push("Sadness")
    if (lower.includes("happy") || lower.includes("excited")) tags.push("Positive")
    if (lower.includes("smoke") || lower.includes("cigarette")) tags.push("Smoking Urge")
    if (lower.includes("overthinking") || (lower.includes("thinking") && lower.includes("too")))
      tags.push("Overthinking")

    return tags
  }

  const handleLog = () => {
    if (!thought.trim()) return

    const newEntry = {
      text: thought,
      timestamp: new Date().toISOString(),
      tags: detectTags(thought)
    }

    setLogs(prev => [newEntry, ...prev])
    setThought("")
  }

  // ===============================
  // DATE GROUPING
  // ===============================
  const formatDateTime = (iso) => new Date(iso).toLocaleString()

  const getDateLabel = (iso) => {
    const date = new Date(iso)
    const today = new Date()
    const yesterday = new Date()
    yesterday.setDate(today.getDate() - 1)

    if (date.toDateString() === today.toDateString()) return "Today"
    if (date.toDateString() === yesterday.toDateString()) return "Yesterday"
    return date.toDateString()
  }

  const groupedLogs = logs.reduce((groups, entry) => {
    const label = getDateLabel(entry.timestamp)
    if (!groups[label]) groups[label] = []
    groups[label].push(entry)
    return groups
  }, {})

  // ===============================
  // WEEKLY ANALYTICS
  // ===============================
  const getStartOfWeek = () => {
    const now = new Date()
    const day = now.getDay()
    return new Date(now.setDate(now.getDate() - day))
  }

  const weeklyLogs = logs.filter(entry =>
    new Date(entry.timestamp) >= getStartOfWeek()
  )

  const tagFrequency = weeklyLogs.reduce((counts, entry) => {
    entry.tags?.forEach(tag => {
      counts[tag] = (counts[tag] || 0) + 1
    })
    return counts
  }, {})

  const chartData = Object.entries(tagFrequency).map(([tag, count]) => ({
    name: tag,
    value: count
  }))

  const timeCluster = logs.reduce((result, entry) => {
    const hour = new Date(entry.timestamp).getHours()
    let bucket = "Night"
    if (hour >= 5 && hour < 12) bucket = "Morning"
    else if (hour >= 12 && hour < 17) bucket = "Afternoon"
    else if (hour >= 17 && hour < 21) bucket = "Evening"

    if (!result[bucket]) result[bucket] = 0
    if (entry.tags?.length) result[bucket] += entry.tags.length
    return result
  }, {})

  // ===============================
  // INSIGHTS
  // ===============================
  const dominantTag = Object.keys(tagFrequency).reduce((a, b) =>
    tagFrequency[a] > tagFrequency[b] ? a : b,
    Object.keys(tagFrequency)[0]
  )

  const dominantTime = Object.keys(timeCluster).reduce((a, b) =>
    timeCluster[a] > timeCluster[b] ? a : b,
    Object.keys(timeCluster)[0]
  )

  const insights = []

  if (dominantTag)
    insights.push(`${dominantTag} appears most frequently this week.`)

  if (dominantTime)
    insights.push(`Emotional intensity is highest during ${dominantTime}.`)

  if (tagFrequency["Smoking Urge"] && dominantTime)
    insights.push(`Smoking urges spike during ${dominantTime}.`)

  if (tagFrequency["Stress"])
    insights.push(`Stress is accumulating — consider recovery.`)

  // ===============================
  // UI
  // ===============================
  return (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-800 dark:text-gray-100 transition-colors duration-300">

    {/* Header */}
    <header className="bg-white dark:bg-gray-900 shadow-sm border-b dark:border-gray-800 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">

        <div>
          <h1 className="text-2xl font-bold dark:text-white">
            Brainlog
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Behavioral Intelligence Dashboard
          </p>
        </div>

        <button
          onClick={() => setDarkMode(!darkMode)}
          className="px-4 py-2 rounded-lg border text-sm font-medium 
                     dark:text-white dark:border-gray-700
                     hover:bg-gray-100 dark:hover:bg-gray-800
                     transition"
        >
          {darkMode ? "Light Mode ☀️" : "Dark Mode 🌙"}
        </button>

      </div>
    </header>

    <div className="max-w-6xl mx-auto px-6 py-8">

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* LEFT COLUMN */}
        <div className="space-y-6">

          {/* Thought Input */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-sm border dark:border-gray-800 transition-colors duration-300">
            <h2 className="font-semibold mb-4">Capture Thought</h2>
            <textarea
              value={thought}
              onChange={(e) => setThought(e.target.value)}
              rows="4"
              placeholder="What's happening in your mind?"
              className="w-full border dark:border-gray-700 dark:bg-gray-800 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <button
              onClick={handleLog}
              className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Log Thought
            </button>
          </div>

          {/* Insights */}
          <div className="bg-blue-50 dark:bg-gray-800 p-6 rounded-xl border dark:border-gray-700 transition-colors duration-300">
            <h2 className="font-semibold mb-4">Behavioral Insights</h2>
            {insights.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No patterns yet.
              </p>
            ) : (
              insights.map((insight, i) => (
                <p key={i} className="text-sm mb-2">
                  • {insight}
                </p>
              ))
            )}
          </div>

        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-6">

          {/* Weekly Summary */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-sm border dark:border-gray-800 transition-colors duration-300">
            <h2 className="font-semibold mb-4">Weekly Tag Summary</h2>
            {Object.entries(tagFrequency).map(([tag, count]) => (
              <div key={tag} className="flex justify-between text-sm mb-2">
                <span>{tag}</span>
                <span className="font-semibold">{count}</span>
              </div>
            ))}
          </div>

{/* Chart */}
<div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-sm border dark:border-gray-800 transition-colors duration-300">
  <h2 className="font-semibold mb-4">Weekly Emotion Chart</h2>

  {chartData.length === 0 ? (
    <p className="text-sm text-gray-500 dark:text-gray-400">
      No data yet.
    </p>
  ) : (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={chartData}
        margin={{ top: 10, right: 20, left: 0, bottom: 20 }}
      >
        <XAxis
          dataKey="name"
          interval={0}
          tick={{ fontSize: 12 }}
          stroke={darkMode ? "#9CA3AF" : "#374151"}
        />
        <YAxis
          allowDecimals={false}
          stroke={darkMode ? "#9CA3AF" : "#374151"}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: darkMode ? "#1f2937" : "#ffffff",
            border: "none",
            borderRadius: "8px",
            color: darkMode ? "#f3f4f6" : "#111827"
          }}
          cursor={{ fill: darkMode ? "#374151" : "#f3f4f6" }}
        />
        <Bar
          dataKey="value"
          fill="#3b82f6"
          radius={[6, 6, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  )}
</div>


          {/* Time Cluster */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-sm border dark:border-gray-800 transition-colors duration-300">
            <h2 className="font-semibold mb-4">Time-of-Day Intensity</h2>
            {Object.entries(timeCluster).map(([bucket, count]) => (
              <div key={bucket} className="flex justify-between text-sm mb-2">
                <span>{bucket}</span>
                <span className="font-semibold">{count}</span>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* Timeline */}
      <div className="mt-12">
        <h2 className="text-lg font-semibold mb-6">Timeline</h2>

        {Object.keys(groupedLogs).map(group => (
          <div key={group} className="mb-8">
            <h3 className="font-medium mb-4">{group}</h3>

            {groupedLogs[group].map((entry, index) => (
              <div key={index} className="bg-white dark:bg-gray-900 p-4 rounded-lg shadow-sm border dark:border-gray-800 mb-3 transition-colors duration-300">
                <div className="text-xs text-gray-400 dark:text-gray-500 mb-2">
                  {formatDateTime(entry.timestamp)}
                </div>
                <p className="mb-2">{entry.text}</p>
                <div className="flex flex-wrap gap-2">
                  {entry.tags?.map((tag, i) => (
                    <span
                      key={i}
                      className="text-xs bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}

          </div>
        ))}
      </div>

    </div>
  </div>
)

}

export default App
