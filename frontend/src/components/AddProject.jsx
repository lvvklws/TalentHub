import { useState } from 'react';
import axios from '../axios'; 
import { Upload } from 'lucide-react'; // Иконка

const AddProject = ({ portfolioId }) => {
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', title);
    formData.append('portfolioId', portfolioId);
    if (file) formData.append('image', file);

    try {
      await axios.post('/projects', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Проект добавлен!');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 border rounded shadow-md bg-white">
      <h2 className="text-xl font-bold mb-4">Добавить проект</h2>
      <input 
        className="border p-2 w-full mb-2"
        placeholder="Название проекта" 
        value={title} 
        onChange={e => setTitle(e.target.value)} 
      />
      <div className="flex items-center gap-2 mb-4">
        <Upload size={20} />
        <input type="file" onChange={e => setFile(e.target.files[0])} />
      </div>
      <button className="bg-blue-600 text-white px-4 py-2 rounded">Сохранить</button>
    </form>
  );
};

export default AddProject;