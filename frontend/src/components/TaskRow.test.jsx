import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import TaskRow from './TaskRow';

describe('TaskRow', () => {
  const task = { _id: 'one', title: 'Write a project update', description: 'Share weekly progress', priority: 'High', dueDate: null, completed: false };
  it('shows task details and invokes completion, edit, and delete actions', () => {
    const onToggle = vi.fn(), onEdit = vi.fn(), onDelete = vi.fn();
    render(<TaskRow task={task} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete}/>);
    expect(screen.getByText(task.title)).toBeInTheDocument(); expect(screen.getByText('High')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Complete task' }));
    fireEvent.click(screen.getByRole('button', { name: 'Edit task' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete task' }));
    expect(onToggle).toHaveBeenCalledWith(task); expect(onEdit).toHaveBeenCalledWith(task); expect(onDelete).toHaveBeenCalledWith(task);
  });
});
