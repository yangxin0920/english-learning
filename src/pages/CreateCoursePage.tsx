import { useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Course, Sentence } from '../types';

const DIFFICULTY_OPTIONS = [
  { value: 'beginner', label: '入门', color: 'text-green-400' },
  { value: 'intermediate', label: '进阶', color: 'text-amber-400' },
  { value: 'advanced', label: '高级', color: 'text-red-400' },
] as const;

const COVER_OPTIONS = ['📚', '🎓', '✏️', '📝', '🏆', '🎯', '💡', '🔤', '📖', '🌟', '🎒', '📋'];

const COLOR_OPTIONS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f59e0b',
  '#10b981', '#06b6d4', '#3b82f6', '#64748b', '#84cc16',
];

function parseImportedText(text: string): Array<{ chinese: string; english: string }> {
  const lines = text.split('\n').filter((l) => l.trim());
  const results: Array<{ chinese: string; english: string }> = [];

  for (const line of lines) {
    const trimmed = line.trim();
    // Try different separators: tab, |, comma, CSV-style
    let parts: string[] = [];

    if (trimmed.includes('\t')) {
      parts = trimmed.split('\t').map((s) => s.trim());
    } else if (trimmed.includes('|')) {
      parts = trimmed.split('|').map((s) => s.trim());
    } else if (trimmed.includes(',')) {
      // CSV: handle quoted fields
      const csvMatch = trimmed.match(/^(?:"([^"]*)"|([^,]*)),\s*(?:"([^"]*)"|([^,]*))$/);
      if (csvMatch) {
        parts = [
          (csvMatch[1] ?? csvMatch[2] ?? '').trim(),
          (csvMatch[3] ?? csvMatch[4] ?? '').trim(),
        ];
      } else {
        parts = trimmed.split(',').map((s) => s.trim());
      }
    }

    if (parts.length >= 2 && parts[0] && parts[1]) {
      results.push({ chinese: parts[0], english: parts[1] });
    }
  }

  return results;
}

function sentenceFromPair(chinese: string, english: string, index: number): Sentence {
  return {
    id: `custom-${Date.now()}-${index}`,
    chinese,
    english,
    words: english.split(/\s+/).filter(Boolean),
  };
}

function getCustomCourses(): Course[] {
  try {
    const raw = localStorage.getItem('customCourses');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCustomCourses(courses: Course[]) {
  localStorage.setItem('customCourses', JSON.stringify(courses));
}

export default function CreateCoursePage() {
  const navigate = useNavigate();
  const { courseId } = useParams<{ courseId?: string }>();
  const isEditing = Boolean(courseId);

  // Load existing course if editing
  const existingCourse = courseId ? getCustomCourses().find((c) => c.id === courseId) : null;

  const [title, setTitle] = useState(existingCourse?.title ?? '');
  const [titleEn, setTitleEn] = useState(existingCourse?.titleEn ?? '');
  const [description, setDescription] = useState(existingCourse?.description ?? '');
  const [difficulty, setDifficulty] = useState<Course['difficulty']>(existingCourse?.difficulty ?? 'beginner');
  const [category, setCategory] = useState(existingCourse?.category ?? '自定义');
  const [cover, setCover] = useState(existingCourse?.cover ?? '📚');
  const [color, setColor] = useState(existingCourse?.color ?? '#6366f1');
  const [sentences, setSentences] = useState<Sentence[]>(existingCourse?.sentences ?? []);

  // Manual add form
  const [newChinese, setNewChinese] = useState('');
  const [newEnglish, setNewEnglish] = useState('');

  // Import area
  const [importText, setImportText] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [importPreview, setImportPreview] = useState<Array<{ chinese: string; english: string }>>([]);

  const handleAddSentence = useCallback(() => {
    if (!newChinese.trim() || !newEnglish.trim()) return;
    const s = sentenceFromPair(newChinese.trim(), newEnglish.trim(), sentences.length);
    setSentences((prev) => [...prev, s]);
    setNewChinese('');
    setNewEnglish('');
  }, [newChinese, newEnglish, sentences.length]);

  const handleRemoveSentence = useCallback((id: string) => {
    setSentences((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const handleParseImport = useCallback(() => {
    const parsed = parseImportedText(importText);
    setImportPreview(parsed);
  }, [importText]);

  const handleConfirmImport = useCallback(() => {
    const newSentences = importPreview.map((p, i) => sentenceFromPair(p.chinese, p.english, sentences.length + i));
    setSentences((prev) => [...prev, ...newSentences]);
    setImportText('');
    setImportPreview([]);
    setShowImport(false);
  }, [importPreview, sentences.length]);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      if (text) {
        setImportText(text);
        const parsed = parseImportedText(text);
        setImportPreview(parsed);
        setShowImport(true);
      }
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  }, []);

  const handleSave = useCallback(() => {
    if (!title.trim() || sentences.length === 0) return;

    const customCourses = getCustomCourses();
    const courseData: Course = {
      id: existingCourse?.id ?? `custom-${Date.now()}`,
      title: title.trim(),
      titleEn: titleEn.trim() || title.trim(),
      description: description.trim(),
      difficulty,
      category,
      cover,
      color,
      sentences,
    };

    if (isEditing && existingCourse) {
      const idx = customCourses.findIndex((c) => c.id === existingCourse.id);
      if (idx >= 0) customCourses[idx] = courseData;
    } else {
      customCourses.push(courseData);
    }

    saveCustomCourses(customCourses);
    navigate('/courses');
  }, [title, titleEn, description, difficulty, category, cover, color, sentences, existingCourse, isEditing, navigate]);

  const handleDelete = useCallback(() => {
    if (!existingCourse) return;
    if (!confirm('确定要删除这个课程吗？')) return;
    const customCourses = getCustomCourses().filter((c) => c.id !== existingCourse.id);
    saveCustomCourses(customCourses);
    // Also clean up progress
    localStorage.removeItem(`progress-${existingCourse.id}`);
    navigate('/courses');
  }, [existingCourse, navigate]);

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 py-6">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-foreground">
              {isEditing ? '编辑课程' : '创建课程'}
            </h1>
            <button
              onClick={() => navigate(-1)}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Basic Info */}
        <section className="bg-card rounded-2xl p-5 border border-border">
          <h2 className="text-lg font-semibold text-foreground mb-4">基本信息</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">课程名称 *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="如：KET 核心词汇"
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">英文名称</label>
              <input
                type="text"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="如：KET Core Vocabulary"
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">课程描述</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="简要描述课程内容..."
                rows={2}
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">难度</label>
                <div className="flex gap-2">
                  {DIFFICULTY_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDifficulty(opt.value)}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all ${
                        difficulty === opt.value
                          ? 'border-primary bg-primary/20 text-primary shadow-sm'
                          : 'border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground'
                      }`}
                    >
                      {difficulty === opt.value && '✓ '}{opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">分类</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="如：考试"
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            {/* Cover */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">封面图标</label>
              <div className="flex flex-wrap gap-2">
                {COVER_OPTIONS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCover(c)}
                    className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border transition-all ${
                      cover === c ? 'border-primary bg-primary/10 scale-110' : 'border-border bg-background hover:border-primary/50'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Color */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">主题色</label>
              <div className="flex flex-wrap gap-2">
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      color === c ? 'border-foreground scale-110' : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Sentences */}
        <section className="bg-card rounded-2xl p-5 border border-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">
              句子列表 <span className="text-muted-foreground text-sm font-normal">({sentences.length} 句)</span>
            </h2>
            <button
              onClick={() => setShowImport(!showImport)}
              className="text-sm text-primary hover:text-primary/80 font-medium transition-colors"
            >
              {showImport ? '收起导入' : '批量导入'}
            </button>
          </div>

          {/* Import Area */}
          {showImport && (
            <div className="mb-4 p-4 bg-background rounded-xl border border-border space-y-3">
              <p className="text-sm text-muted-foreground">
                支持格式：每行一句，用逗号、竖线或 Tab 分隔中英文。也可上传 CSV/TXT 文件。
              </p>
              <textarea
                value={importText}
                onChange={(e) => {
                  setImportText(e.target.value);
                  setImportPreview([]);
                }}
                placeholder={"我喜欢吃苹果 | I like to eat apples\n今天天气很好 | The weather is nice today\n或者粘贴:\n我喜欢吃苹果,I like to eat apples"}
                rows={5}
                className="w-full bg-card border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none font-mono text-sm"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleParseImport}
                  disabled={!importText.trim()}
                  className="px-4 py-2 bg-primary/10 text-primary rounded-xl text-sm font-medium hover:bg-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  预览解析
                </button>
                <label className="px-4 py-2 bg-primary/10 text-primary rounded-xl text-sm font-medium hover:bg-primary/20 cursor-pointer transition-colors">
                  上传文件
                  <input type="file" accept=".csv,.txt,.tsv" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>

              {/* Import Preview */}
              {importPreview.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground">
                    解析到 {importPreview.length} 条句子：
                  </p>
                  <div className="max-h-40 overflow-y-auto space-y-1">
                    {importPreview.map((p, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm bg-card rounded-lg px-3 py-1.5">
                        <span className="text-muted-foreground w-6 text-right">{i + 1}.</span>
                        <span className="text-foreground">{p.chinese}</span>
                        <span className="text-muted-foreground">→</span>
                        <span className="text-primary">{p.english}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={handleConfirmImport}
                    className="w-full py-2 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors"
                  >
                    确认导入 {importPreview.length} 条句子
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Manual Add */}
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newChinese}
              onChange={(e) => setNewChinese(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddSentence()}
              placeholder="中文句子"
              className="flex-1 bg-background border border-border rounded-xl px-4 py-2.5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <input
              type="text"
              value={newEnglish}
              onChange={(e) => setNewEnglish(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddSentence()}
              placeholder="English sentence"
              className="flex-1 bg-background border border-border rounded-xl px-4 py-2.5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <button
              onClick={handleAddSentence}
              disabled={!newChinese.trim() || !newEnglish.trim()}
              className="px-4 py-2.5 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              添加
            </button>
          </div>

          {/* Sentence List */}
          {sentences.length > 0 ? (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {sentences.map((s, idx) => (
                <div
                  key={s.id}
                  className="flex items-center gap-3 bg-background rounded-xl px-4 py-3 border border-border group hover:border-primary/30 transition-colors"
                >
                  <span className="text-muted-foreground text-sm w-7 text-right shrink-0">{idx + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-foreground text-sm truncate">{s.chinese}</p>
                    <p className="text-primary text-sm truncate">{s.english}</p>
                  </div>
                  <button
                    onClick={() => handleRemoveSentence(s.id)}
                    className="text-muted-foreground hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all shrink-0"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p className="text-4xl mb-2">📝</p>
              <p className="text-sm">添加句子开始创建课程</p>
              <p className="text-xs mt-1">手动输入或批量导入</p>
            </div>
          )}
        </section>

        {/* Actions */}
        <div className="flex gap-3">
          {isEditing && (
            <button
              onClick={handleDelete}
              className="px-6 py-3 bg-red-500/10 text-red-400 rounded-xl font-medium hover:bg-red-500/20 transition-colors"
            >
              删除课程
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={!title.trim() || sentences.length === 0}
            className="flex-1 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isEditing ? '保存修改' : '创建课程'} ({sentences.length} 句)
          </button>
        </div>
      </div>
    </div>
  );
}
