import { supabase } from './supabase';
import { toFriendlyError } from './tasksService';
import { decode } from 'base64-arraybuffer';

export async function uploadProof(userId, taskId, photoBase64, note) {
    const path = `${userId}/${taskId}/${Date.now()}.jpg`;
    const arrayBuffer = decode(photoBase64);

    const { error: uploadError } = await supabase.storage.from('proofs').upload(path, arrayBuffer, { contentType: 'image/jpeg' })
    if (uploadError) throw toFriendlyError(uploadError);

    const { error: insertError } = await supabase
        .from('proofs')
        .insert({ task_id: taskId, photo_path: path, note });

    if (insertError) throw toFriendlyError(insertError)
}