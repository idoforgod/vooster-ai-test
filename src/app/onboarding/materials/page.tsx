'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { FileUpload } from '@/components/ui/file-upload';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

async function listMaterials() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('training_materials')
    .select('id,title,file_url,created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as { id: string; title: string; file_url: string; created_at: string }[];
}

async function uploadMaterial(file: File, title: string) {
  const supabase = createClient();
  const key = `${Date.now()}_${file.name}`;
  const { error: upErr } = await supabase.storage.from('training-materials').upload(key, file, { upsert: false });
  if (upErr) throw upErr;
  const { data: pub } = supabase.storage.from('training-materials').getPublicUrl(key);
  const { error: insErr } = await supabase
    .from('training_materials')
    .insert({ title, file_url: pub.publicUrl });
  if (insErr) throw insErr;
}

export default function TrainingMaterialsPage() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ['training:materials'], queryFn: listMaterials });
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const { mutateAsync, isPending, error } = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error('파일을 선택하세요');
      await uploadMaterial(file, title || file.name);
    },
    onSuccess: () => {
      setFile(null);
      setTitle('');
      qc.invalidateQueries({ queryKey: ['training:materials'] });
    },
  });

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-semibold">교육 자료</h1>
      <div className="grid gap-2 max-w-md">
        <FileUpload onFileChange={setFile} accept="*/*">{file ? file.name : '클릭하여 파일 선택'}</FileUpload>
        <Input placeholder="제목 (선택)" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Button onClick={() => mutateAsync()} disabled={!file || isPending}>업로드</Button>
        {error && <p className="text-sm text-destructive">{String((error as any)?.message || error)}</p>}
      </div>
      <div className="space-y-2">
        {(data ?? []).map((m) => (
          <a key={m.id} href={m.file_url} target="_blank" className="block rounded-md border p-3 bg-white">
            {m.title}
          </a>
        ))}
        {(!data || data.length === 0) && <p className="text-sm text-muted-foreground">자료가 없습니다.</p>}
      </div>
    </div>
  );
}




