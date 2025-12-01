import { useState, useEffect } from 'react';
import { Tag, Plus, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface UserTag {
  id: string;
  entry_id: string;
  tag: string;
  created_at: string;
}

interface SegmentationProps {
  entryId: string;
  entryEmail: string;
}

export default function UserSegmentation({ entryId, entryEmail: _entryEmail }: SegmentationProps) {
  const [tags, setTags] = useState<UserTag[]>([]);
  const [newTag, setNewTag] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const commonTags = ['VIP', 'Early Adopter', 'Influencer', 'Beta Tester', 'High Engager', 'Team Member'];

  useEffect(() => {
    loadTags();
  }, [entryId]);

  const loadTags = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('user_tags')
        .select('*')
        .eq('entry_id', entryId);

      if (error) throw error;
      if (data) setTags(data);
    } catch (error) {
      console.error('Error loading tags:', error);
    } finally {
      setLoading(false);
    }
  };

  const addTag = async (tag: string) => {
    if (!tag.trim()) return;

    setAdding(true);
    try {
      const { error } = await supabase
        .from('user_tags')
        .insert({ entry_id: entryId, tag: tag.trim() });

      if (error) throw error;
      await loadTags();
      setNewTag('');
    } catch (error: any) {
      if (error.code === '23505') {
        alert('Tag already exists for this user');
      } else {
        console.error('Error adding tag:', error);
      }
    } finally {
      setAdding(false);
    }
  };

  const removeTag = async (tagId: string) => {
    try {
      const { error } = await supabase
        .from('user_tags')
        .delete()
        .eq('id', tagId);

      if (error) throw error;
      await loadTags();
    } catch (error) {
      console.error('Error removing tag:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500" />
      </div>
    );
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Tag className="w-5 h-5 text-blue-400" />
        <h3 className="text-lg font-semibold text-white">User Tags</h3>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {tags.length > 0 ? (
          tags.map((tag) => (
            <div
              key={tag.id}
              className="flex items-center gap-2 px-3 py-1.5 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-lg text-sm"
            >
              <span>{tag.tag}</span>
              <button
                onClick={() => removeTag(tag.id)}
                className="hover:text-blue-100 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))
        ) : (
          <p className="text-slate-400 text-sm">No tags assigned yet</p>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex gap-2">
          <input
            type="text"
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addTag(newTag)}
            placeholder="Add custom tag..."
            className="flex-1 px-3 py-2 bg-slate-900/50 border border-slate-600 rounded-lg text-white text-sm placeholder-slate-400 focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={() => addTag(newTag)}
            disabled={adding || !newTag.trim()}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>

        <div>
          <p className="text-xs text-slate-400 mb-2">Quick tags:</p>
          <div className="flex flex-wrap gap-2">
            {commonTags.map((tag) => (
              <button
                key={tag}
                onClick={() => addTag(tag)}
                disabled={adding || tags.some(t => t.tag === tag)}
                className="px-3 py-1 bg-slate-700/50 text-slate-300 rounded-lg text-xs hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
