document.addEventListener('DOMContentLoaded', () => {
    const completeToggle = document.querySelector('[data-testid="test-todo-complete-toggle"]');
    const statusDisplay = document.querySelector('[data-testid="test-todo-status"]');
    const card = document.querySelector('[data-testid="test-todo-card"]');
    const timeRemaining = document.querySelector('[data-testid="test-todo-time-remaining"]');
    const overdueIndicator = document.querySelector('[data-testid="test-todo-overdue-indicator"]');
    const expandToggle = document.querySelector('[data-testid="test-todo-expand-toggle"]');
    const collapsibleSection = document.querySelector('[data-testid="test-todo-collapsible-section"]');
    const statusControl = document.querySelector('[data-testid="test-todo-status-control"]');

    const titleDisplay = document.querySelector('[data-testid="test-todo-title"]');
    const descriptionDisplay = document.querySelector('[data-testid="test-todo-description"]');
    const priorityBadge = document.querySelector('[data-testid="test-todo-priority"]');
    const dueDateDisplay = document.querySelector('[data-testid="test-todo-due-date"]');

    const editBtn = document.querySelector('[data-testid="test-todo-edit-button"]');
    const cancelBtn = document.querySelector('[data-testid="test-todo-cancel-button"]');
    const editContainer = document.querySelector('.edit-container');
    const editForm = document.querySelector('[data-testid="test-todo-edit-form"]');
    const editTitleInput = document.querySelector('[data-testid="test-todo-edit-title-input"]');
    const editPrioritySelect = document.querySelector('[data-testid="test-todo-edit-priority-select"]');
    const editDescriptionInput = document.querySelector('[data-testid="test-todo-edit-description-input"]');
    const editDueDateInput = document.querySelector('[data-testid="test-todo-edit-due-date-input"]');
    const saveBtn = document.querySelector('[data-testid="test-todo-save-button"]');

    let timeOfDeadline = new Date('2026-04-17T23:59:59').getTime();

    function formatDueDate(dateString) {
        const date = new Date(dateString);
        if (Number.isNaN(date.getTime())) return '';
        return date.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
    }

    function toLocalDatetimeValue(dateString) {
        const date = new Date(dateString);
        if (Number.isNaN(date.getTime())) return '';

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');

        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }

    function setPriority(value) {
        priorityBadge.classList.remove('priority-low', 'priority-medium', 'priority-high');
        priorityBadge.classList.add(`priority-${value}`);
        priorityBadge.innerText = value.charAt(0).toUpperCase() + value.slice(1);
    }

    function updateTime() {
        if (statusDisplay.innerText === 'Done') {
            timeRemaining.innerText = 'Completed';
            overdueIndicator.innerText = '';
            return;
        }

        const currentDateTime = Date.now();
        const timeDifference = timeOfDeadline - currentDateTime;

        if (timeDifference <= 0) {
            const hoursOver = Math.floor(Math.abs(timeDifference) / (1000 * 60 * 60));
            timeRemaining.innerText = `Overdue by ${hoursOver} hour(s)`;
            overdueIndicator.innerText = 'Overdue';
            overdueIndicator.style.color = 'red';
        } else {
            const days = Math.floor(timeDifference / (1000 * 60 * 60 * 24));
            const hours = Math.floor((timeDifference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((timeDifference % (1000 * 60 * 60)) / (1000 * 60));

            if (days === 0) {
                timeRemaining.innerText = 'Due today';
            } else if (days === 1) {
                timeRemaining.innerText = 'Due tomorrow';
            } else if (days > 0) {
                timeRemaining.innerText = `Due in ${days} days, ${hours} hours`;
            } else {
                timeRemaining.innerText = `Due in ${hours} hours, ${minutes} minutes`;
            }
        }
    }

    function setDone(isDone) {
        if (isDone) {
            card.classList.add('completed');
            statusDisplay.innerText = 'Done';
            statusControl.value = 'Done';
            completeToggle.checked = true;
        } else {
            card.classList.remove('completed');
            statusDisplay.innerText = 'Pending';
            statusControl.value = 'Pending';
            completeToggle.checked = false;
        }
    }

    let originalValues = {};

    function openEditForm() {
        originalValues = {
            title: titleDisplay.innerText.trim(),
            description: descriptionDisplay.innerText.trim(),
            priority: priorityBadge.classList.contains('priority-high')
                ? 'high'
                : priorityBadge.classList.contains('priority-low')
                ? 'low'
                : 'medium',
            dueDate: dueDateDisplay.getAttribute('datetime')
        };

        editTitleInput.value = originalValues.title;
        editDescriptionInput.value = originalValues.description;
        editPrioritySelect.value = originalValues.priority;
        editDueDateInput.value = toLocalDatetimeValue(originalValues.dueDate);
        editContainer.style.display = 'block';
    }

    function closeEditForm() {
        editContainer.style.display = 'none';
        saveBtn.disabled = false;
        saveBtn.innerText = 'Save';
    }

    function cancelEdit() {
        // Restore original values to display
        titleDisplay.innerText = originalValues.title;
        descriptionDisplay.innerText = originalValues.description;
        setPriority(originalValues.priority);
        if (originalValues.dueDate) {
            dueDateDisplay.setAttribute('datetime', originalValues.dueDate);
            dueDateDisplay.innerText = `Due ${formatDueDate(originalValues.dueDate)}`;
            timeOfDeadline = new Date(originalValues.dueDate).getTime();
        }
        updateTime();
        closeEditForm();
    }

    function updateDisplayFromForm() {
        titleDisplay.innerText = editTitleInput.value.trim();
        descriptionDisplay.innerText = editDescriptionInput.value.trim();

        const selectedPriority = editPrioritySelect.value;
        setPriority(selectedPriority);

        const selectedDueDate = editDueDateInput.value;
        if (selectedDueDate) {
            dueDateDisplay.setAttribute('datetime', selectedDueDate);
            dueDateDisplay.innerText = `Due ${formatDueDate(selectedDueDate)}`;
            timeOfDeadline = new Date(selectedDueDate).getTime();
        }

        updateTime();
    }

    updateTime();
    setInterval(updateTime, 30000);

    statusControl.addEventListener('change', () => {
        const value = statusControl.value;
        statusDisplay.innerText = value;

        if (value === 'Done') {
            setDone(true);
        } else {
            card.classList.remove('completed');
            completeToggle.checked = false;
        }
    });

    completeToggle.addEventListener('change', () => setDone(completeToggle.checked));

    expandToggle.onclick = () => {
        const isExpanded = expandToggle.getAttribute('aria-expanded') === 'true';
        expandToggle.setAttribute('aria-expanded', !isExpanded);
        collapsibleSection.classList.toggle('collapsed');
        collapsibleSection.classList.toggle('expanded');
        expandToggle.innerText = isExpanded ? 'Read more' : 'Show less';
    };

    editBtn.onclick = openEditForm;
    cancelBtn.onclick = cancelEdit;

    editForm.onsubmit = (event) => {
        event.preventDefault();
        saveBtn.disabled = true;
        saveBtn.innerText = 'Saving...';

        setTimeout(() => {
            updateDisplayFromForm();
            closeEditForm();
        }, 800);
    };

    document.querySelector('[data-testid="test-todo-delete-button"]').onclick = () => {
        alert('You have deleted the todo');
    };
});



