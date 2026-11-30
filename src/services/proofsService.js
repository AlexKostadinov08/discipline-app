import { supabase } from './supabase';
import { decode } from 'base64-arraybuffer';

import { toFriendlyError } from './tasksService';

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

export async function getProofByTask(taskId) {
    const { data: proofs, error } = await supabase
        .from('proofs')
        .select('id, photo_path, note, created_at')
        .eq('task_id', taskId)
        .order('created_at', { ascending: false });

    if (error) throw toFriendlyError(error);
    if (proofs.length === 0) return [];

    const paths = proofs.map((proof) => proof.photo_path);
    const { data: urls, error: urlError } = await supabase.storage
        .from('proofs')
        .createSignedUrls(paths, 3600);

    if (urlError) {
        throw toFriendlyError(urlError);
    }

    return proofs.map((proof, index) => ({ ...proof, url: urls[index].signedUrl }))
}

export async function deleteProof(proof) {
    const { error: deleteError } = await supabase
        .from('proofs')
        .delete()
        .eq('id', proof.id);

    if (deleteError) throw toFriendlyError(deleteError);

    const { error: removeError } = await supabase.storage
        .from('proofs')
        .remove([proof.photo_path]);

    if (removeError) console.warn('Could not remove proof photo:', removeError);
}

export async function getProofsMeta() {
    const { data: proofs, error } = await supabase
        .from('proofs')
        .select('task_id, created_at')
    
    if (error) throw toFriendlyError(error);
    if (proofs.length === 0) return [];
г
    return proofs
}