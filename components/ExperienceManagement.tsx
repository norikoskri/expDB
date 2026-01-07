'use client';

import { useState, useEffect } from 'react';
import { Experience } from '@/types';
import { getAllExperiencesAsync, createExperience, updateExperience, deleteExperience } from '@/lib/services/experienceService';
import ExperienceForm from '@/components/ExperienceForm';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';

export default function ExperienceManagement() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExperience, setEditingExperience] = useState<Experience | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadExperiences();
  }, []);

  const loadExperiences = async () => {
    setIsLoading(true);
    const data = await getAllExperiencesAsync();
    setExperiences(data);
    setIsLoading(false);
  };

  const handleCreate = () => {
    setEditingExperience(null);
    setIsFormOpen(true);
  };

  const handleEdit = (experience: Experience) => {
    setEditingExperience(experience);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('この体験談を削除してもよろしいですか？')) {
      deleteExperience(id);
      loadExperiences();
    }
  };

  const handleSave = (data: Omit<Experience, 'id' | 'createdAt' | 'updatedAt' | 'viewCount' | 'useCount'>) => {
    if (editingExperience) {
      updateExperience(editingExperience.id, data);
    } else {
      createExperience(data);
    }

    setIsFormOpen(false);
    setEditingExperience(null);
    loadExperiences();
  };

  const handleCancel = () => {
    setIsFormOpen(false);
    setEditingExperience(null);
  };

  if (isFormOpen) {
    return (
      <div>
        <h2 className="text-2xl font-bold mb-4">
          {editingExperience ? '体験談を編集' : '新しい体験談を登録'}
        </h2>
        <ExperienceForm
          experience={editingExperience || undefined}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">体験談一覧</h2>
        <Button onClick={handleCreate} variant="primary">
          新規登録
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-gray-500">
          <p>読み込み中...</p>
        </div>
      ) : experiences.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>まだ体験談が登録されていません</p>
          <p className="text-sm mt-2">「新規登録」ボタンから体験談を追加してください</p>
        </div>
      ) : (
        <div className="space-y-4">
          {experiences.map(experience => (
            <Card key={experience.id}>
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-2">{experience.title}</h3>
                  <p className="text-gray-600 mb-3 line-clamp-2">{experience.content}</p>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {experience.tags.map(tag => (
                      <Badge key={tag} variant="primary">{tag}</Badge>
                    ))}
                  </div>
                  <div className="text-sm text-gray-500">
                    閲覧: {experience.viewCount}回 | 使用: {experience.useCount}回 |
                    作成: {new Date(experience.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  <Button onClick={() => handleEdit(experience)} variant="secondary" size="sm">
                    編集
                  </Button>
                  <Button onClick={() => handleDelete(experience.id)} variant="danger" size="sm">
                    削除
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
