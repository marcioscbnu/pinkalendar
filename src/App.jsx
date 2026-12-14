import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  RefreshCw,
  Undo2,
  Sparkles,
  User,
  HeartHandshake,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Edit3,
  CheckCircle2,
  Database,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from './lib/supabase';

const formatDateISO = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const parseISODate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const TODAY_ISO = formatDateISO(new Date());

const INITIAL_DEMO_EVENTS = [
  {
    id: '1',
    title: 'Drenagem Linfática — Mariana',
    category: 'profissional',
    procedure_or_type: 'Drenagem Linfática',
    client_or_note: 'Sessão 3/10 • Óleo de semente de uva',
    event_date: TODAY_ISO,
    start_time: '09:00',
    end_time: '10:00',
    status: 'confirmado',
  },
  {
    id: '2',
    title: 'Massagem Relaxante — Camila',
    category: 'profissional',
    procedure_or_type: 'Massagem Relaxante',
    client_or_note: 'Aromaterapia lavanda',
    event_date: TODAY_ISO,
    start_time: '10:30',
    end_time: '11:30',
    status: 'confirmado',
  },
  {
    id: '3',
    title: 'Almoço & Descanso',
    category: 'pessoal',
    procedure_or_type: 'Rotina Pessoal',
    client_or_note: 'Pausa obrigatória',
    event_date: TODAY_ISO,
    start_time: '12:00',
    end_time: '13:30',
    status: 'confirmado',
  },
  {
    id: '4',
    title: 'Pedras Quentes — Fernanda',
    category: 'profissional',
    procedure_or_type: 'Pedras Quentes',
    client_or_note: 'Foco lombar e cervical',
    event_date: TODAY_ISO,
    start_time: '14:30',
    end_time: '16:00',
    status: 'confirmado',
  },
  {
    id: '5',
    title: 'Pilates',
    category: 'pessoal',
    procedure_or_type: 'Saúde / Bem-estar',
    client_or_note: 'Estúdio Centro',
    event_date: TODAY_ISO,
    start_time: '18:00',
    end_time: '19:00',
    status: 'confirmado',
  },
];

const DAY_TEMPLATES = {
  spaIntenso: {
    label: 'Dia Cheio de Atendimentos (5 Sessões)',
    items: [
      { title: 'Massagem Modeladora', category: 'profissional', procedure_or_type: 'Modeladora', client_or_note: 'Horário reservado', start_time: '08:30', end_time: '09:30' },
      { title: 'Drenagem Linfática', category: 'profissional', procedure_or_type: 'Drenagem', client_or_note: 'Horário reservado', start_time: '10:00', end_time: '11:00' },
      { title: 'Almoço', category: 'pessoal', procedure_or_type: 'Pessoal', client_or_note: 'Intervalo', start_time: '12:00', end_time: '13:30' },
      { title: 'Liberação Miofascial', category: 'profissional', procedure_or_type: 'Miofascial', client_or_note: 'Horário reservado', start_time: '14:00', end_time: '15:00' },
      { title: 'Massagem Relaxante', category: 'profissional', procedure_or_type: 'Relaxante', client_or_note: 'Horário reservado', start_time: '15:30', end_time: '16:30' },
    ],
  },
  autocuidado: {
    label: 'Dia Livre / Autocuidado & Pessoal',
    items: [
      { title: 'Manhã Livre & Café sem Pressa', category: 'pessoal', procedure_or_type: 'Pessoal', client_or_note: 'Descanso', start_time: '09:00', end_time: '11:00' },
      { title: 'Reposição de Óleos e Cremes', category: 'profissional', procedure_or_type: 'Gestão Espaço', client_or_note: 'Estoque', start_time: '14:00', end_time: '15:30' },
      { title: 'Caminhada / Lazer', category: 'pessoal', procedure_or_type: 'Bem-estar', client_or_note: 'Tempo pessoal', start_time: '17:00', end_time: '18:30' },
    ],
  },
};

export default function App() {
  const [events, setEvents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(TODAY_ISO);
  const [viewMode, setViewMode] = useState('diaria');
  const [loading, setLoading] = useState(true);
  const [backupDay, setBackupDay] = useState(null);

  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [isReplaceModalOpen, setIsReplaceModalOpen] = useState(false);
  const [replaceSourceDate, setReplaceSourceDate] = useState('');

  const [form, setForm] = useState({
    title: '',
    category: 'profissional',
    procedure_or_type: '',
    client_or_note: '',
    event_date: TODAY_ISO,
    start_time: '09:00',
    end_time: '10:00',
  });

  const fetchEvents = async () => {
    setLoading(true);
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('pinkalendar_events')
        .select('*')
        .order('event_date', { ascending: true })
        .order('start_time', { ascending: true });

      if (!error && data) {
        setEvents(data);
        setLoading(false);
        return;
      }
    }

    const saved = localStorage.getItem('pinkalendar_events_v1');
    if (saved) {
      setEvents(JSON.parse(saved));
    } else {
      setEvents(INITIAL_DEMO_EVENTS);
      localStorage.setItem('pinkalendar_events_v1', JSON.stringify(INITIAL_DEMO_EVENTS));
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const persistLocal = (nextEvents) => {
    setEvents(nextEvents);
    localStorage.setItem('pinkalendar_events_v1', JSON.stringify(nextEvents));
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      start_time: form.start_time.slice(0, 5),
      end_time: form.end_time.slice(0, 5),
    };

    if (isSupabaseConfigured && supabase) {
      if (editingEvent) {
        await supabase.from('pinkalendar_events').update(payload).eq('id', editingEvent.id);
      } else {
        await supabase.from('pinkalendar_events').insert([payload]);
      }
      await fetchEvents();
    } else {
      if (editingEvent) {
        persistLocal(events.map((ev) => (ev.id === editingEvent.id ? { ...ev, ...payload } : ev)));
      } else {
        persistLocal([...events, { ...payload, id: crypto.randomUUID(), status: 'confirmado' }]);
      }
    }

    setIsEventModalOpen(false);
    setEditingEvent(null);
  };

  const handleDeleteEvent = async (id) => {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('pinkalendar_events').delete().eq('id', id);
      await fetchEvents();
    } else {
      persistLocal(events.filter((ev) => ev.id !== id));
    }
  };

  const replaceDayEvents = async (newItemsList) => {
    const currentDayEvents = events.filter((ev) => ev.event_date === selectedDate);
    setBackupDay({ date: selectedDate, items: currentDayEvents });

    const formattedNew = newItemsList.map((item) => ({
      title: item.title,
      category: item.category,
      procedure_or_type: item.procedure_or_type || '',
      client_or_note: item.client_or_note || '',
      event_date: selectedDate,
      start_time: item.start_time.slice(0, 5),
      end_time: item.end_time.slice(0, 5),
      status: 'confirmado',
    }));

    if (isSupabaseConfigured && supabase) {
      await supabase.from('pinkalendar_events').delete().eq('event_date', selectedDate);
      if (formattedNew.length > 0) {
        await supabase.from('pinkalendar_events').insert(formattedNew);
      }
      await fetchEvents();
    } else {
      const remaining = events.filter((ev) => ev.event_date !== selectedDate);
      const withIds = formattedNew.map((item) => ({ ...item, id: crypto.randomUUID() }));
      persistLocal([...remaining, ...withIds]);
    }

    setIsReplaceModalOpen(false);
  };

  const handleUndoReplace = async () => {
    if (!backupDay) return;
    if (isSupabaseConfigured && supabase) {
      await supabase.from('pinkalendar_events').delete().eq('event_date', backupDay.date);
      if (backupDay.items.length > 0) {
        const clean = backupDay.items.map(({ id, created_at, ...rest }) => rest);
        await supabase.from('pinkalendar_events').insert(clean);
      }
      await fetchEvents();
    } else {
      const remaining = events.filter((ev) => ev.event_date !== backupDay.date);
      persistLocal([...remaining, ...backupDay.items]);
    }
    setBackupDay(null);
  };

  const openNewModal = (date = selectedDate) => {
    setEditingEvent(null);
    setForm({
      title: '',
      category: 'profissional',
      procedure_or_type: '',
      client_or_note: '',
      event_date: date,
      start_time: '09:00',
      end_time: '10:00',
    });
    setIsEventModalOpen(true);
  };

  const openEditModal = (ev) => {
    setEditingEvent(ev);
    setForm({
      title: ev.title,
      category: ev.category,
      procedure_or_type: ev.procedure_or_type || '',
      client_or_note: ev.client_or_note || '',
      event_date: ev.event_date,
      start_time: ev.start_time.slice(0, 5),
      end_time: ev.end_time.slice(0, 5),
    });
    setIsEventModalOpen(true);
  };

  const shiftDate = (days) => {
    const dt = parseISODate(selectedDate);
    dt.setDate(dt.getDate() + days);
    setSelectedDate(formatDateISO(dt));
  };

  const dayEvents = useMemo(
    () =>
      events
        .filter((ev) => ev.event_date === selectedDate)
        .sort((a, b) => a.start_time.localeCompare(b.start_time)),
    [events, selectedDate]
  );

  const weekDays = useMemo(() => {
    const base = parseISODate(selectedDate);
    const dayOfWeek = base.getDay();
    const start = new Date(base);
    start.setDate(base.getDate() - dayOfWeek);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return formatDateISO(d);
    });
  }, [selectedDate]);

  const monthDays = useMemo(() => {
    const base = parseISODate(selectedDate);
    const year = base.getFullYear();
    const month = base.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay();
    const totalCells = 35;
    return Array.from({ length: totalCells }, (_, i) => {
      const d = new Date(year, month, 1 - startOffset + i);
      return {
        iso: formatDateISO(d),
        dayNum: d.getDate(),
        inCurrentMonth: d.getMonth() === month,
      };
    });
  }, [selectedDate]);

  const formattedHeaderDate = useMemo(() => {
    const dt = parseISODate(selectedDate);
    return dt.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  }, [selectedDate]);

  return (
    <div className="min-h-screen artistic-canvas text-white relative overflow-x-hidden">
      <svg
        className="pointer-events-none fixed inset-0 w-full h-full opacity-30"
        viewBox="0 0 1440 900"
        fill="none"
      >
        <path
          d="M-80 220 C 260 60, 540 390, 920 180 C 1180 40, 1340 240, 1540 120"
          stroke="url(#brushGrad1)"
          strokeWidth="48"
          strokeLinecap="round"
        />
        <path
          d="M-50 740 C 340 580, 720 840, 1120 620 C 1300 520, 1420 660, 1520 590"
          stroke="url(#brushGrad2)"
          strokeWidth="64"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="brushGrad1" x1="0" y1="0" x2="1440" y2="0">
            <stop offset="0%" stopColor="#ff1e8a" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#9333ea" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#ff1e8a" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="brushGrad2" x1="0" y1="0" x2="1440" y2="0">
            <stop offset="0%" stopColor="#6b21a8" stopOpacity="0.15" />
            <stop offset="55%" stopColor="#db2777" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#7c1fff" stopOpacity="0.45" />
          </linearGradient>
        </defs>
      </svg>

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-black/60 backdrop-blur-xl border border-pink-500/25 rounded-3xl p-5 shadow-[0_0_45px_rgba(255,30,138,0.16)]">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 via-fuchsia-600 to-purple-700 flex items-center justify-center shadow-lg shadow-pink-500/30">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-pink-400 via-fuchsia-400 to-purple-400 bg-clip-text text-transparent">
                PinKalendar
              </h1>
              <p className="text-xs text-zinc-400 flex items-center gap-2">
                <span>Agenda Unificada • Massoterapia & Vida Pessoal</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] bg-white/5 border border-white/10">
                  <Database className="w-3 h-3 text-pink-400" />
                  {isSupabaseConfigured ? 'Supabase Conectado' : 'Modo Local (Configure .env)'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="bg-zinc-950/90 p-1 rounded-2xl border border-purple-500/30 flex">
              {[
                { id: 'diaria', label: 'Diária' },
                { id: 'semanal', label: 'Semanal' },
                { id: 'mensal', label: 'Mensal' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setViewMode(tab.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                    viewMode === tab.id
                      ? 'bg-gradient-to-r from-pink-600 to-purple-700 text-white shadow-md shadow-pink-600/30'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => openNewModal(selectedDate)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 font-semibold text-sm shadow-lg shadow-pink-600/30 transition"
            >
              <Plus className="w-4 h-4" />
              Novo Compromisso
            </button>
          </div>
        </header>

        <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-black/50 backdrop-blur-md border border-white/10 rounded-2xl px-5 py-3.5">
          <div className="flex items-center gap-3">
            <button
              onClick={() => shiftDate(viewMode === 'mensal' ? -30 : viewMode === 'semanal' ? -7 : -1)}
              className="p-2 rounded-xl bg-white/5 hover:bg-pink-500/20 border border-white/10 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSelectedDate(TODAY_ISO)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-purple-600/20 border border-purple-500/40 text-purple-200 hover:bg-purple-600/30"
            >
              Hoje
            </button>
            <button
              onClick={() => shiftDate(viewMode === 'mensal' ? 30 : viewMode === 'semanal' ? 7 : 1)}
              className="p-2 rounded-xl bg-white/5 hover:bg-pink-500/20 border border-white/10 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <span className="font-semibold capitalize text-sm md:text-base text-pink-100">
              {formattedHeaderDate}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-pink-300">
              <span className="w-3 h-3 rounded-full bg-pink-500 inline-block shadow shadow-pink-500" />
              Profissional (Massoterapia)
            </span>
            <span className="flex items-center gap-1.5 text-purple-300">
              <span className="w-3 h-3 rounded-full bg-purple-500 inline-block shadow shadow-purple-500" />
              Pessoal
            </span>
          </div>
        </div>

        <main className="mt-6">
          {loading ? (
            <div className="text-center py-20 text-pink-300">Carregando sua agenda...</div>
          ) : viewMode === 'diaria' ? (
            <div className="bg-black/65 backdrop-blur-xl border border-pink-500/20 rounded-3xl p-6 shadow-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-white/10">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Tudo para este dia ({dayEvents.length} {dayEvents.length === 1 ? 'compromisso' : 'compromissos'})
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Atendimentos e compromissos pessoais integrados em ordem cronológica
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {backupDay && backupDay.date === selectedDate && (
                    <button
                      onClick={handleUndoReplace}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-semibold hover:bg-amber-500/30 transition"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      Desfazer Substituição
                    </button>
                  )}
                  <button
                    onClick={() => setIsReplaceModalOpen(true)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600/25 border border-purple-500/40 text-purple-200 text-xs font-semibold hover:bg-purple-600/40 transition"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Substituir Eventos do Dia
                  </button>
                </div>
              </div>

              {dayEvents.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="text-zinc-400 text-sm mb-4">Nenhum compromisso agendado para este dia.</p>
                  <button
                    onClick={() => openNewModal(selectedDate)}
                    className="px-4 py-2 rounded-xl bg-pink-600/30 border border-pink-500/40 text-pink-200 text-sm hover:bg-pink-600/40"
                  >
                    + Adicionar primeiro horário
                  </button>
                </div>
              ) : (
                <div className="mt-5 space-y-3">
                  {dayEvents.map((ev) => {
                    const isPro = ev.category === 'profissional';
                    return (
                      <div
                        key={ev.id}
                        className={`group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border transition ${
                          isPro
                            ? 'bg-gradient-to-r from-pink-950/50 via-black/70 to-black/70 border-pink-500/40 hover:border-pink-400'
                            : 'bg-gradient-to-r from-purple-950/50 via-black/70 to-black/70 border-purple-500/40 hover:border-purple-400'
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div
                            className={`px-3 py-2 rounded-xl text-center min-w-[84px] font-mono text-xs font-bold ${
                              isPro
                                ? 'bg-pink-500/20 text-pink-300 border border-pink-500/30'
                                : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                            }`}
                          >
                            <div>{ev.start_time.slice(0, 5)}</div>
                            <div className="text-[10px] opacity-70">até {ev.end_time.slice(0, 5)}</div>
                          </div>

                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                  isPro
                                    ? 'bg-pink-500/25 text-pink-200'
                                    : 'bg-purple-500/25 text-purple-200'
                                }`}
                              >
                                {isPro ? (
                                  <>
                                    <HeartHandshake className="w-3 h-3" /> Profissional
                                  </>
                                ) : (
                                  <>
                                    <User className="w-3 h-3" /> Pessoal
                                  </>
                                )}
                              </span>
                              {ev.procedure_or_type && (
                                <span className="text-xs text-zinc-400">• {ev.procedure_or_type}</span>
                              )}
                            </div>

                            <h3 className="text-base font-bold text-white mt-1">{ev.title}</h3>
                            {ev.client_or_note && (
                              <p className="text-xs text-zinc-300 mt-0.5">{ev.client_or_note}</p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center">
                          <button
                            onClick={() => openEditModal(ev)}
                            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-zinc-300 transition"
                            title="Editar"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteEvent(ev.id)}
                            className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/25 text-red-300 transition"
                            title="Excluir"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : viewMode === 'semanal' ? (
            <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
              {weekDays.map((iso) => {
                const dt = parseISODate(iso);
                const list = events
                  .filter((ev) => ev.event_date === iso)
                  .sort((a, b) => a.start_time.localeCompare(b.start_time));
                const isSelected = iso === selectedDate;

                return (
                  <div
                    key={iso}
                    onClick={() => setSelectedDate(iso)}
                    className={`cursor-pointer rounded-2xl p-3 bg-black/65 backdrop-blur-xl border transition min-h-[260px] flex flex-col ${
                      isSelected
                        ? 'border-pink-500 shadow-[0_0_25px_rgba(255,30,138,0.25)]'
                        : 'border-white/10 hover:border-purple-500/40'
                    }`}
                  >
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
                      <div>
                        <div className="text-[11px] uppercase text-zinc-400">
                          {dt.toLocaleDateString('pt-BR', { weekday: 'short' })}
                        </div>
                        <div className="text-lg font-bold text-white">{dt.getDate()}</div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDate(iso);
                          openNewModal(iso);
                        }}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-pink-500/30 text-pink-300"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="space-y-1.5 flex-1">
                      {list.map((ev) => (
                        <div
                          key={ev.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(ev);
                          }}
                          className={`p-2 rounded-xl text-xs border ${
                            ev.category === 'profissional'
                              ? 'bg-pink-500/15 border-pink-500/40 text-pink-100'
                              : 'bg-purple-500/15 border-purple-500/40 text-purple-100'
                          }`}
                        >
                          <div className="font-mono text-[10px] opacity-80">{ev.start_time.slice(0, 5)}</div>
                          <div className="font-semibold truncate">{ev.title}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-black/65 backdrop-blur-xl border border-purple-500/25 rounded-3xl p-4">
              <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-zinc-400 pb-3">
                {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((d) => (
                  <div key={d}>{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-2">
                {monthDays.map(({ iso, dayNum, inCurrentMonth }) => {
                  const list = events.filter((ev) => ev.event_date === iso);
                  const isSelected = iso === selectedDate;
                  return (
                    <div
                      key={iso}
                      onClick={() => {
                        setSelectedDate(iso);
                        setViewMode('diaria');
                      }}
                      className={`cursor-pointer min-h-[96px] p-2 rounded-2xl border transition ${
                        !inCurrentMonth ? 'opacity-35 bg-black/30 border-white/5' : 'bg-black/60 border-white/10'
                      } ${isSelected ? 'border-pink-500 ring-1 ring-pink-500' : 'hover:border-pink-400/50'}`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold">{dayNum}</span>
                        {list.length > 0 && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300">
                            {list.length}
                          </span>
                        )}
                      </div>
                      <div className="space-y-1">
                        {list.slice(0, 2).map((ev) => (
                          <div
                            key={ev.id}
                            className={`truncate text-[10px] px-1.5 py-0.5 rounded ${
                              ev.category === 'profissional'
                                ? 'bg-pink-500/25 text-pink-200'
                                : 'bg-purple-500/25 text-purple-200'
                            }`}
                          >
                            {ev.start_time.slice(0, 5)} {ev.title}
                          </div>
                        ))}
                        {list.length > 2 && (
                          <div className="text-[10px] text-zinc-400">+{list.length - 2} mais</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      </div>

      {isEventModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEvent}
            className="w-full max-w-md bg-[#0e0914] border border-pink-500/40 rounded-3xl p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-pink-300">
              {editingEvent ? 'Editar Compromisso' : 'Novo Compromisso na Agenda'}
            </h3>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setForm({ ...form, category: 'profissional' })}
                className={`py-2.5 rounded-xl text-xs font-bold border transition ${
                  form.category === 'profissional'
                    ? 'bg-pink-600 border-pink-400 text-white'
                    : 'bg-white/5 border-white/10 text-zinc-400'
                }`}
              >
                Profissional (Massagem)
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, category: 'pessoal' })}
                className={`py-2.5 rounded-xl text-xs font-bold border transition ${
                  form.category === 'pessoal'
                    ? 'bg-purple-600 border-purple-400 text-white'
                    : 'bg-white/5 border-white/10 text-zinc-400'
                }`}
              >
                Pessoal
              </button>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Título / Cliente</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Ex: Drenagem Linfática — Ana Paula"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/70 border border-white/15 text-sm focus:border-pink-500 outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Técnica / Tipo</label>
                <input
                  value={form.procedure_or_type}
                  onChange={(e) => setForm({ ...form, procedure_or_type: e.target.value })}
                  placeholder="Ex: Relaxante, Consulta..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/70 border border-white/15 text-sm focus:border-pink-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Data</label>
                <input
                  type="date"
                  required
                  value={form.event_date}
                  onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/70 border border-white/15 text-sm focus:border-pink-500 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Início</label>
                <input
                  type="time"
                  required
                  value={form.start_time}
                  onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/70 border border-white/15 text-sm focus:border-pink-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Término</label>
                <input
                  type="time"
                  required
                  value={form.end_time}
                  onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/70 border border-white/15 text-sm focus:border-pink-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Observações</label>
              <input
                value={form.client_or_note}
                onChange={(e) => setForm({ ...form, client_or_note: e.target.value })}
                placeholder="Ex: Pacote 5 sessões, óleo essencial..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/70 border border-white/15 text-sm focus:border-pink-500 outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEventModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs text-zinc-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 text-xs font-bold shadow-lg shadow-pink-600/30"
              >
                Salvar na Agenda
              </button>
            </div>
          </form>
        </div>
      )}

      {isReplaceModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#0e0914] border border-purple-500/40 rounded-3xl p-6 space-y-5 shadow-2xl">
            <div>
              <h3 className="text-lg font-bold text-purple-300">Substituir Eventos de {selectedDate}</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Todos os compromissos atuais deste dia serão substituídos pela nova programação escolhida (com botão para desfazer em seguida).
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-pink-300">1. Aplicar Modelo Pronto de Dia:</div>
              {Object.entries(DAY_TEMPLATES).map(([key, tpl]) => (
                <button
                  key={key}
                  onClick={() => replaceDayEvents(tpl.items)}
                  className="w-full text-left p-3.5 rounded-2xl bg-white/5 hover:bg-pink-500/15 border border-white/10 hover:border-pink-500/40 transition flex items-center justify-between"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">{tpl.label}</div>
                    <div className="text-xs text-zinc-400">{tpl.items.length} blocos de horário</div>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-pink-400" />
                </button>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <div className="text-xs font-semibold text-purple-300">2. Copiar Programação de Outra Data:</div>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={replaceSourceDate}
                  onChange={(e) => setReplaceSourceDate(e.target.value)}
                  className="flex-1 px-3.5 py-2 rounded-xl bg-black/70 border border-white/15 text-sm"
                />
                <button
                  disabled={!replaceSourceDate}
                  onClick={() => {
                    const sourceItems = events.filter((ev) => ev.event_date === replaceSourceDate);
                    replaceDayEvents(sourceItems);
                  }}
                  className="px-4 py-2 rounded-xl bg-purple-600 disabled:opacity-40 text-xs font-bold"
                >
                  Copiar e Substituir
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between">
              <button
                onClick={() => replaceDayEvents([])}
                className="px-4 py-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-semibold hover:bg-red-500/25"
              >
                Zerar Todos os Eventos do Dia
              </button>
              <button
                onClick={() => setIsReplaceModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs text-zinc-400 hover:text-white"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
