import { supabase } from './supabase';
import { toFriendlyError } from './tasksService';

export async function uploadProof(userId, taskId, photoUri, note) {
    const path = `${userId}/${taskId}/${Date.now()}.jpg`;
    const arrayBuffer = await fetch(photoUri).then((res) => res.arrayBuffer());

    const { error: uploadError } = await supabase.storage.from('proofs').upload(path, arrayBuffer, { contentType: 'image/jpeg' })
    if (uploadError) throw toFriendlyError(uploadError);

    const { error: insertError } = await supabase
        .from('proofs')
        .insert({ task_id: taskId, photo_path: path, note });

    if (insertError) throw toFriendlyError(insertError)
}