import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Target,
  Plus,
  Calendar,
  TrendingUp,
  MoreVertical,
  Edit2,
  Trash2,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Pie } from "recharts";
import { PieChart, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

interface Goal {
  goalId: string;
  teamId: string;
  name: string;
  description: string;
  dueDate: string;
  dateCreated: string;
  dateUpdated: string;
}

interface Task {
  id: string;
  status: string | null;
}

interface GoalTrackerProps {
  teamId: string;
}

interface CreateGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  teamId: string;
  onGoalCreated: () => void;
}

function CreateGoalModal({ isOpen, onClose, teamId, onGoalCreated }: CreateGoalModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "https://draconially-tintometric-stevie.ngrok-free.dev/api/Goals",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify({
            teamId,
            name: name.trim(),
            description: description.trim(),
            dueDate: dueDate || new Date().toISOString(),
          }),
        }
      );

      if (response.ok) {
        setName("");
        setDescription("");
        setDueDate("");
        onGoalCreated();
        onClose();
      } else {
        alert("Failed to create goal");
      }
    } catch (error) {
      console.error("Error creating goal:", error);
      alert("Error creating goal");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-xl shadow-2xl w-full max-w-md"
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-gray-900">Create New Goal</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Goal Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter goal name..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your goal..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>

          <div className="flex items-center gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {isSubmitting ? "Creating..." : "Create Goal"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export function GoalTracker({ teamId }: GoalTrackerProps) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [currentGoalIndex, setCurrentGoalIndex] = useState(0);
  const [direction, setDirection] = useState(0); // For animation direction

  useEffect(() => {
    if (teamId) {
      fetchGoals();
      fetchTeamTasks();
    }
  }, [teamId]);

  const fetchGoals = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Goals/team/${teamId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setGoals(data);
        if (data.length > 0) {
          setSelectedGoal(data[0]);
          setCurrentGoalIndex(0);
        }
      }
    } catch (error) {
      console.error("Error fetching goals:", error);
    }
  };

  const fetchTeamTasks = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      
      // Fetch all spaces for this team
      const spacesResponse = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Spaces/my-spaces`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (spacesResponse.ok) {
        const spaces = await spacesResponse.json();
        const teamSpaces = spaces.filter((s: any) => s.teamId === teamId);

        // Fetch lists for each space
        const allTasks: Task[] = [];
        for (const space of teamSpaces) {
          const listsResponse = await fetch(
            `https://draconially-tintometric-stevie.ngrok-free.dev/api/Lists/space/${space.spaceId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
                "ngrok-skip-browser-warning": "true",
              },
            }
          );

          if (listsResponse.ok) {
            const lists = await listsResponse.json();
            
            // Fetch tasks for each list
            for (const list of lists) {
              const tasksResponse = await fetch(
                `https://draconially-tintometric-stevie.ngrok-free.dev/api/Tasks/by-list/${list.listId}`,
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                    "ngrok-skip-browser-warning": "true",
                  },
                }
              );

              if (tasksResponse.ok) {
                const listTasks = await tasksResponse.json();
                allTasks.push(...listTasks);
              }
            }
          }
        }

        setTasks(allTasks);
      }
    } catch (error) {
      console.error("Error fetching team tasks:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    if (!confirm("Are you sure you want to delete this goal?")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `https://draconially-tintometric-stevie.ngrok-free.dev/api/Goals/${goalId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (response.ok) {
        fetchGoals();
      } else {
        alert("Failed to delete goal");
      }
    } catch (error) {
      console.error("Error deleting goal:", error);
      alert("Error deleting goal");
    }
  };

  const getWorkloadData = () => {
    const toDo = tasks.filter((t) => t.status === "TO DO").length;
    const inProgress = tasks.filter((t) => t.status === "IN PROGRESS").length;
    const complete = tasks.filter((t) => t.status === "COMPLETE").length;

    return [
      { name: "TO DO", value: toDo, color: "#9CA3AF" },
      { name: "IN PROGRESS", value: inProgress, color: "#8B5CF6" },
      { name: "COMPLETE", value: complete, color: "#10B981" },
    ];
  };

  const workloadData = getWorkloadData();
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === "COMPLETE").length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { 
      month: "short", 
      day: "numeric", 
      year: "numeric" 
    });
  };

  // Navigation handlers
  const handlePreviousGoal = () => {
    if (currentGoalIndex > 0) {
      const newIndex = currentGoalIndex - 1;
      setDirection(-1);
      setCurrentGoalIndex(newIndex);
      setSelectedGoal(goals[newIndex]);
    }
  };

  const handleNextGoal = () => {
    if (currentGoalIndex < goals.length - 1) {
      const newIndex = currentGoalIndex + 1;
      setDirection(1);
      setCurrentGoalIndex(newIndex);
      setSelectedGoal(goals[newIndex]);
    }
  };

  // Animation variants
  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction > 0 ? -300 : 300,
      opacity: 0,
    }),
  };

  return (
    <div className="bg-white rounded-b-xl border border-gray-200 border-t-0 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Target className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-gray-900">Goals</h2>
            <p className="text-xs text-gray-500">{goals.length} active goals</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Navigation buttons - only show if we have goals */}
          {goals.length > 1 && selectedGoal && (
            <div className="flex items-center gap-1 mr-2">
              <button
                onClick={handlePreviousGoal}
                disabled={currentGoalIndex === 0}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                title="Previous goal"
              >
                <ChevronLeft className="w-4 h-4 text-gray-600" />
              </button>
              <span className="text-xs text-gray-500 min-w-[50px] text-center">
                {currentGoalIndex + 1} / {goals.length}
              </span>
              <button
                onClick={handleNextGoal}
                disabled={currentGoalIndex === goals.length - 1}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                title="Next goal"
              >
                <ChevronRight className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          )}
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>New Goal</span>
          </button>
        </div>
      </div>

      {/* Goals List */}
      {goals.length > 0 ? (
        <div className="space-y-3 mb-6">
          {goals.map((goal, index) => (
            <motion.div
              key={goal.goalId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                selectedGoal?.goalId === goal.goalId
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
              onClick={() => {
                setSelectedGoal(goal);
                setCurrentGoalIndex(index);
                setDirection(index > currentGoalIndex ? 1 : -1);
              }}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h3 className="text-sm text-gray-900">{goal.name}</h3>
                  {goal.description && (
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                      {goal.description}
                    </p>
                  )}
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteGoal(goal.goalId);
                  }}
                  className="p-1 hover:bg-red-50 rounded transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-500" />
                </button>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Calendar className="w-3 h-3" />
                <span>Due {formatDate(goal.dueDate)}</span>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 mb-6">
          <Target className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-500 mb-2">No goals yet</p>
          <p className="text-xs text-gray-400">Create your first goal to track progress</p>
        </div>
      )}

      {/* Workload Chart */}
      {totalTasks > 0 && (
        <div className="border-t border-gray-200 pt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm text-gray-900">Workload by Status</h3>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <TrendingUp className="w-4 h-4" />
              <span>{completionRate}% Complete</span>
            </div>
          </div>

          <div className="h-64 min-h-[256px] w-full">
            <ResponsiveContainer width="100%" height="100%" minHeight={256}>
              <PieChart>
                <Pie
                  data={workloadData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name} ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {workloadData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-xs text-gray-500 mb-1">To Do</div>
              <div className="text-gray-900">{workloadData[0].value}</div>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-xs text-purple-600 mb-1">In Progress</div>
              <div className="text-gray-900">{workloadData[1].value}</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-xs text-green-600 mb-1">Complete</div>
              <div className="text-gray-900">{workloadData[2].value}</div>
            </div>
          </div>
        </div>
      )}

      {/* Create Goal Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <CreateGoalModal
            isOpen={showCreateModal}
            onClose={() => setShowCreateModal(false)}
            teamId={teamId}
            onGoalCreated={fetchGoals}
          />
        )}
      </AnimatePresence>
    </div>
  );
}