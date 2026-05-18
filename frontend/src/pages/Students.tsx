import { useEffect, useState } from 'react';
import { studentService } from '../services/api';
import type { Student } from '../types';
import { useAuth } from '../context/AuthContext';
import { TrashIcon, PencilIcon, PlusIcon } from '@heroicons/react/24/outline';

export default function Students() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const { logout, prof } = useAuth();

  const [formData, setFormData] = useState({ name: '', email: '', age: '', grade: '' });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const { data } = await studentService.getAll();
      setStudents(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = { name: formData.name, email: formData.email, age: Number(formData.age), grade: formData.grade };
      if (editingStudent?._id) {
        await studentService.update(editingStudent._id, payload);
      } else {
        await studentService.create(payload);
      }
      setIsModalOpen(false);
      setEditingStudent(null);
      setFormData({ name: '', email: '', age: '', grade: '' });
      fetchStudents();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setFormData({ name: student.name, email: student.email, age: student.age.toString(), grade: student.grade });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure?')) {
      await studentService.delete(id);
      fetchStudents();
    }
  };

  const openModal = () => {
    setEditingStudent(null);
    setFormData({ name: '', email: '', age: '', grade: '' });
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-base-200">
      <nav className="navbar bg-base-100 shadow">
        <div className="flex-1">
          <a className="btn btn-ghost text-xl">Student Manager</a>
        </div>
        <div className="flex gap-2">
          <span className="self-center mr-2">Welcome, {prof?.name}</span>
          <button onClick={logout} className="btn btn-ghost">Logout</button>
        </div>
      </nav>

      <div className="container mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Students</h1>
          <button onClick={openModal} className="btn btn-primary">
            <PlusIcon className="w-5 h-5 mr-2" />
            Add Student
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="table table-zebra w-full">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Age</th>
                <th>Grade</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student._id}>
                  <td>{student.name}</td>
                  <td>{student.email}</td>
                  <td>{student.age}</td>
                  <td>{student.grade}</td>
                  <td className="flex gap-2">
                    <button onClick={() => handleEdit(student)} className="btn btn-sm btn-warning">
                      <PencilIcon className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(student._id!)} className="btn btn-sm btn-error">
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg">{editingStudent ? 'Edit Student' : 'Add Student'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <input
                type="text"
                placeholder="Name"
                className="input input-bordered w-full"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
              <input
                type="email"
                placeholder="Email"
                className="input input-bordered w-full"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
              <input
                type="number"
                placeholder="Age"
                className="input input-bordered w-full"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Grade"
                className="input input-bordered w-full"
                value={formData.grade}
                onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                required
              />
              <div className="modal-action">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn">Cancel</button>
                <button type="submit" className="btn btn-primary">{editingStudent ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
          <div className="modal-backdrop" onClick={() => setIsModalOpen(false)}></div>
        </div>
      )}
    </div>
  );
}