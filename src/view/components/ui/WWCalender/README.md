## Usage
- Data Pass to show the data in calander
    const sampleCalendarData = [
        // Events without time (all-day events)
        {
            date: "2025-11-05",
            data: {
                title: "Team Meeting",
                color: "#4CAF50",
                positionCheck: 0,
                description: "Monthly team sync"
            }
        },
        {
            date: "2025-11-05",
            data: {
                title: "Project Review",
                color: "#2196F3",
                positionCheck: 1,
                description: "Q4 project review"
            }
        },

        // Multiple events on same day
        {
            date: "2025-11-10",
            data: {
                title: "Workshop",
                color: "#FF9800",
                positionCheck: 0
            }
        },
        {
            date: "2025-11-10",
            data: {
                title: "Training",
                color: "#9C27B0",
                positionCheck: 1
            }
        },

        // Events with time
        {
            date: "2025-11-15",
            time: "09:00 AM",
            data: {
                title: "Client Call",
                color: "#F44336",
                positionCheck: 0,
                duration: "1 hour"
            }
        },
        {
            date: "2025-11-15",
            time: "02:30 PM",
            data: {
                title: "Design Review",
                color: "#00BCD4",
                positionCheck: 1,
                location: "Conference Room A"
            }
        },

        // Different dates
        {
            date: "2025-11-20",
            time: "10:00 AM",
            data: {
                title: "Sprint Planning",
                color: "#8BC34A",
                positionCheck: 0
            }
        },
        {
            date: "2025-11-25",
            data: {
                title: "Holiday",
                color: "#E91E63",
                positionCheck: 0,
                type: "holiday"
            }
        },

        // Events for previous/next month testing
        {
            date: "2025-10-28",
            data: {
                title: "Past Event",
                color: "#607D8B",
                positionCheck: 0
            }
        },
        {
            date: "2025-12-03",
            data: {
                title: "Future Event",
                color: "#3F51B5",
                positionCheck: 1
            }
        }
    ];

### Component Use
    <WWCalendar
        data={sampleCalendarData}
        calenderViewType='M'
        // showCurrentDate={false}
        onClickValue={(data) => console.log(data)}
        boldFont="YourBoldFont"
        lightFont="YourLightFont"
    />