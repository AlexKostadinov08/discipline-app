import { supabase } from './supabase';

const TASK_FIELDS =
    'id, title, description, category, difficulty, deadline, is_daily, is_active, created_at';

export function toFriendlyError(error) {
    console.warn('Supabase error:', error);

    const message = error?.message ?? '';
    const isNetworkError =
        message.includes('Network request failed') || message.includes('Failed to fetch');

    if (isNetworkError) {
        return new Error('Cannot reach the server. Check your internet connection.');
    }

    return new Error('Something went wrong on the server. Please try again.');
}

export async function getTasks() {
    const { data, error } = await supabase
        .from('tasks')
        .select(TASK_FIELDS)
        .order('created_at', { ascending: false });

    if (error) throw toFriendlyError(error);
    return data;
}

export async function getTaskById(taskId) {
    const { data, error } = await supabase
        .from('tasks')
        .select(TASK_FIELDS)
        .eq('id', taskId)
        .single();

    if (error) throw toFriendlyError(error);
    return data;
}

export async function createTask(task) {
    const { data, error } = await supabase
        .from('tasks')
        .insert(task)
        .select(TASK_FIELDS)
        .single();

    if (error) throw toFriendlyError(error);
    return data;
}

export async function updateTask(taskId, changes) {
    const { data, error } = await supabase
        .from('tasks')
        .update(changes)
        .eq('id', taskId)
        .select(TASK_FIELDS)
        .single();

    if (error) throw toFriendlyError(error);
    return data;
}

export async function deleteTask(taskId) {
    const { data: proofs } = await supabase
        .from('proofs')
        .select('photo_path')
        .eq('task_id', taskId);

    const { error } = await supabase.from('tasks').delete().eq('id', taskId);

    if (error) throw toFriendlyError(error);

    const paths = (proofs ?? []).map((proof) => proof.photo_path);

    if (paths.length > 0) {
        const { error: removeError } = await supabase.storage.from('proofs').remove(paths);

        if (removeError) console.warn('Could not remove proof photos:', removeError);
    }
}
