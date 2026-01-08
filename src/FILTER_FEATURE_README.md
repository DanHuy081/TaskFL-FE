# Task Filter Feature

## Overview
Hệ thống lọc task với giao diện đẹp mắt, màu sắc pastel dịu mắt và dễ sử dụng. Tính năng này cho phép người dùng lọc task theo nhiều tiêu chí khác nhau.

## Components

### 1. TaskFilter Component (`/components/TaskFilter.tsx`)
Component chính để hiển thị filter panel với các tùy chọn lọc:

**Filter Options:**
- **Search**: Tìm kiếm task theo tên hoặc description
- **Priority**: Lọc theo mức độ ưu tiên (High/Urgent, Medium/Normal, Low)
- **Status**: Lọc theo trạng thái (To Do, In Progress, Complete)
- **Due Date**: Lọc theo deadline (Overdue, Today, This Week, No Date)
- **Assignee**: Lọc theo người được assign task

**Features:**
- Collapsible sections cho mỗi filter category
- Active filter count badge
- Clear all filters button
- Smooth animations với Motion/React
- Pastel color scheme

### 2. FilterBadges Component (`/components/FilterBadges.tsx`)
Component hiển thị các filter đang active dưới dạng badges có thể remove:

**Features:**
- Visual badges với màu sắc tương ứng cho mỗi filter type
- Quick remove button trên mỗi badge
- Animated entry/exit với Motion
- Emoji indicators cho dễ nhận biết

## Integration in TaskView

### State Management
```typescript
const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
const [availableAssignees, setAvailableAssignees] = useState<Assignee[]>([]);
const [filterOptions, setFilterOptions] = useState<FilterOptions>({
  search: "",
  priorities: [],
  statuses: [],
  assignees: [],
  dueDateFilter: null,
});
```

### Filter Logic
Filter được apply trong useEffect hook, theo dõi `tasks` và `filterOptions`:

1. **Search Filter**: Tìm kiếm trong `task.name` và `task.description`
2. **Priority Filter**: So sánh `task.priority` với danh sách priorities đã chọn
3. **Status Filter**: So sánh `task.status` với danh sách statuses đã chọn
4. **Due Date Filter**: 
   - Overdue: `dueDate < today`
   - Today: `dueDate === today`
   - This Week: `today <= dueDate <= (today + 7 days)`
   - No Date: `!dueDate`
5. **Assignee Filter**: Kiểm tra `task.assignees` có chứa userId đã chọn

### Data Fetching Enhancement
- **fetchTasks()**: Được cải tiến để fetch assignees cho mỗi task và lưu vào `task.assignees`
- **fetchAssignedTasks()**: Tương tự, fetch assignees cho assigned tasks
- **fetchAllAssignees()**: Collect tất cả assignees từ tất cả tasks để populate filter dropdown

## UI/UX Features

### Filter Panel
- **Position**: Absolute positioned dropdown từ filter button
- **Animation**: Smooth fade + scale animation khi open/close
- **Auto-close**: Click outside để đóng panel
- **Sections**: Collapsible sections với chevron icons

### Filter Badges
- **Location**: Hiển thị ngay dưới toolbar
- **Gradient Background**: Subtle gradient from purple to pink
- **Interactive**: Hover effects và click để remove individual filters
- **Responsive**: Flex wrap để hiển thị tốt trên mọi screen size

### Toolbar Counter
Hiển thị số lượng tasks sau khi filter:
```
10 tasks (filtered from 50)
```

## Color Scheme

### Priority Colors
- 🔴 High/Urgent: `bg-red-100 text-red-700`
- 🟡 Medium/Normal: `bg-yellow-100 text-yellow-700`
- 🔵 Low: `bg-blue-100 text-blue-700`

### Status Colors
- 📝 To Do: `bg-gray-100 text-gray-700`
- ⚡ In Progress: `bg-purple-100 text-purple-700`
- ✅ Complete: `bg-green-100 text-green-700`

### Filter Badge Colors
- Search: Gray
- Priority: Red/Yellow/Blue based on priority
- Status: Gray/Purple/Green based on status
- Due Date: Blue
- Assignee: Purple

## Usage Example

```typescript
// In TaskView component
<TaskFilter
  onFilterChange={handleFilterChange}
  availableAssignees={availableAssignees}
/>

<FilterBadges 
  filters={filterOptions} 
  onRemoveFilter={handleRemoveFilter} 
/>
```

## Performance Optimization

1. **Memoization**: Filter logic runs only when `tasks` or `filterOptions` change
2. **Efficient Fetching**: Assignees are fetched once per task list load
3. **Debouncing**: Search input could be enhanced with debouncing (future improvement)

## Future Enhancements

1. **Save Filter Presets**: Cho phép user save các filter combinations thường dùng
2. **Advanced Date Filters**: Custom date range selector
3. **Tag Filter**: Khi tag system được implement
4. **Sort Integration**: Combine filter với sort options
5. **Filter Analytics**: Show statistics về filtered results
6. **Export Filtered Tasks**: Export filtered task list to CSV/Excel

## Notes

- Filter hoạt động với cả Board view, List view, và Calendar view
- Filter state được reset khi chuyển đổi giữa các list/workspace
- Assignee filter yêu cầu fetch data từ TaskAssignees API endpoint
- All filters work independently và có thể combine với nhau
