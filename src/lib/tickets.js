import { supabase } from './supabaseClient'

export async function fetchTickets() {
  const { data, error } = await supabase
    .from('tickets')
    .select('*, requester:requester_id(full_name, email), agent:assigned_agent_id(full_name, email)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function fetchTicket(id) {
  const { data, error } = await supabase
    .from('tickets')
    .select('*, requester:requester_id(full_name, email), agent:assigned_agent_id(full_name, email)')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

export async function createTicket({ title, description, category, priority, requesterId }) {
  const { data, error } = await supabase
    .from('tickets')
    .insert([{ title, description, category, priority, requester_id: requesterId }])
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateTicketStatus(id, status) {
  const { data, error } = await supabase
    .from('tickets')
    .update({ status })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function assignTicket(id, agentId) {
  const { data, error } = await supabase
    .from('tickets')
    .update({ assigned_agent_id: agentId, status: 'in_progress' })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function fetchComments(ticketId) {
  const { data, error } = await supabase
    .from('comments')
    .select('*, author:author_id(full_name, email)')
    .eq('ticket_id', ticketId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function addComment(ticketId, authorId, body) {
  const { data, error } = await supabase
    .from('comments')
    .insert([{ ticket_id: ticketId, author_id: authorId, body }])
    .select()
    .single()
  if (error) throw error
  return data
}

export async function fetchAgents() {
  const { data, error } = await supabase.from('profiles').select('*').eq('role', 'agent')
  if (error) throw error
  return data
}
