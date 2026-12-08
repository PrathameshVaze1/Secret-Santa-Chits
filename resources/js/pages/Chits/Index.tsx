import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

type Chit = {
    id: number;
    chit_number: number;
    is_opened: boolean;
    name: string | null;
};

type OpenedChitFlash = {
    id: number;
    chit_number: number;
    name: string;
};

type PageProps = {
    chits: Chit[];
    total_count: number;
    opened_count: number;
};

type FilterMode = 'all' | 'unopened' | 'opened';

const TILT_CLASSES = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', 'rotate-0', '-rotate-1', 'rotate-1'];

function isOpenedChitFlash(value: unknown): value is OpenedChitFlash {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const candidate = value as Record<string, unknown>;
    return (
        typeof candidate.id === 'number' &&
        typeof candidate.chit_number === 'number' &&
        typeof candidate.name === 'string'
    );
}

export default function Index({ chits, total_count, opened_count }: PageProps) {
    const { flash } = usePage();
    const toast = typeof flash.toast === 'string' ? flash.toast : null;
    const flashedOpenedChit = isOpenedChitFlash(flash.opened_chit) ? flash.opened_chit : null;

    const [filter, setFilter] = useState<FilterMode>('all');
    const [openingId, setOpeningId] = useState<number | null>(null);
    const [confirmShuffle, setConfirmShuffle] = useState(false);
    const [shuffling, setShuffling] = useState(false);
    const [spotlightChit, setSpotlightChit] = useState<OpenedChitFlash | null>(flashedOpenedChit);

    useEffect(() => {
        if (flashedOpenedChit) {
            setSpotlightChit(flashedOpenedChit);
        }
    }, [flashedOpenedChit]);

    const unopenedChits = chits.filter((chit) => !chit.is_opened);
    const filteredChits = chits.filter((chit) => {
        if (filter === 'unopened') return !chit.is_opened;
        if (filter === 'opened') return chit.is_opened;
        return true;
    });

    const progressPercent = total_count > 0 ? Math.round((opened_count / total_count) * 100) : 0;

    function openChit(chit: Chit) {
        if (openingId !== null || shuffling) return;

        if (chit.is_opened && chit.name) {
            setSpotlightChit({
                id: chit.id,
                chit_number: chit.chit_number,
                name: chit.name,
            });
            return;
        }

        setOpeningId(chit.id);
        router.post(
            `/chits/${chit.id}/open`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setOpeningId(null),
            },
        );
    }

    function pickRandomChit() {
        if (unopenedChits.length === 0 || openingId !== null || shuffling) return;
        const randomIndex = Math.floor(Math.random() * unopenedChits.length);
        openChit(unopenedChits[randomIndex]);
    }

    function reshuffleChits() {
        if (shuffling || openingId !== null) return;

        setShuffling(true);
        router.post(
            '/chit-shuffles',
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setShuffling(false);
                    setConfirmShuffle(false);
                    setSpotlightChit(null);
                },
            },
        );
    }

    return (
        <>
            <Head title="Secret Santa Chits" />

            <div className="min-h-screen bg-[#f5efe4] text-[#2c1f14]">
                <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
                    <header className="mb-8 rounded-2xl border border-[#dfd2bc] bg-[#fbf7ef] p-6 shadow-sm">
                        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <div className="inline-flex items-center gap-2 rounded-full border border-[#e3c8c2] bg-[#fdf1ef] px-3 py-1 text-xs font-medium tracking-wide text-[#9f2d20] uppercase">
                                    Secret Santa Draw
                                </div>
                                <h1 className="mt-2 font-serif text-3xl tracking-tight text-[#23180f] sm:text-4xl">
                                    Folded Paper Chits
                                </h1>
                                <p className="mt-1 text-sm text-[#6b5847]">
                                    Each chit holds a random number on the outside. Tap any folded chit to open it and
                                    reveal the name inside.
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                                <button
                                    type="button"
                                    onClick={pickRandomChit}
                                    disabled={unopenedChits.length === 0 || openingId !== null || shuffling}
                                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#9f2d20] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#872419] disabled:cursor-not-allowed disabled:opacity-45"
                                >
                                    Pick Random Chit
                                </button>

                                {confirmShuffle ? (
                                    <div className="flex items-center gap-2 rounded-xl border border-[#dfb5ae] bg-[#fdf1ef] px-3 py-1.5">
                                        <span className="text-xs font-medium text-[#872419]">
                                            Reset &amp; reshuffle all?
                                        </span>
                                        <button
                                            type="button"
                                            onClick={reshuffleChits}
                                            disabled={shuffling}
                                            className="cursor-pointer rounded-lg bg-[#9f2d20] px-2.5 py-1 text-xs font-medium text-white transition hover:bg-[#872419] disabled:opacity-50"
                                        >
                                            {shuffling ? 'Shuffling...' : 'Yes'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setConfirmShuffle(false)}
                                            disabled={shuffling}
                                            className="cursor-pointer rounded-lg border border-[#d9cbb5] bg-white px-2.5 py-1 text-xs font-medium text-[#544334] transition hover:bg-[#f5efe4]"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setConfirmShuffle(true)}
                                        disabled={shuffling || openingId !== null}
                                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#d6c6ae] bg-white px-4 py-2.5 text-sm font-medium text-[#3b2b1d] shadow-xs transition hover:bg-[#f7f1e7] disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        Reshuffle Chits
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="mt-6 flex flex-col gap-4 border-t border-[#eadfcd] pt-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-4">
                                <div className="text-sm font-medium text-[#4a392a]">
                                    {opened_count} of {total_count} opened
                                </div>
                                <div className="h-2 w-40 overflow-hidden rounded-full bg-[#e8dcc7]">
                                    <div
                                        className="h-full rounded-full bg-[#2f6b47] transition-all duration-300"
                                        style={{ width: `${progressPercent}%` }}
                                    />
                                </div>
                            </div>

                            <div className="inline-flex rounded-xl border border-[#dfd2bc] bg-[#f3eadb] p-1">
                                {(
                                    [
                                        { key: 'all', label: `All (${total_count})` },
                                        { key: 'unopened', label: `Folded (${unopenedChits.length})` },
                                        { key: 'opened', label: `Opened (${opened_count})` },
                                    ] as const
                                ).map((tab) => (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => setFilter(tab.key)}
                                        className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                                            filter === tab.key
                                                ? 'bg-white text-[#23180f] shadow-xs'
                                                : 'text-[#6b5847] hover:text-[#23180f]'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </header>

                    {toast && (
                        <div
                            role="status"
                            className="mb-6 rounded-xl border border-[#c3decb] bg-[#eef7f0] px-4 py-3 text-sm font-medium text-[#215234]"
                        >
                            {toast}
                        </div>
                    )}

                    {filteredChits.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-[#d8c8af] bg-[#fbf7ef] p-12 text-center">
                            <p className="font-serif text-2xl text-[#3b2b1d]">No chits in this view</p>
                            <p className="mt-1 text-sm text-[#766351]">
                                Switch filters or reshuffle the chits to start a fresh round.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                            {filteredChits.map((chit) => {
                                const tilt = TILT_CLASSES[chit.chit_number % TILT_CLASSES.length];
                                const isOpening = openingId === chit.id;

                                if (chit.is_opened) {
                                    return (
                                        <button
                                            key={chit.id}
                                            type="button"
                                            onClick={() => openChit(chit)}
                                            className="group relative flex min-h-40 cursor-pointer flex-col justify-between overflow-hidden rounded-lg border border-[#dccdb5] bg-[#fffdf8] p-4 text-left shadow-[0_6px_14px_-6px_rgba(45,30,15,0.2)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_12px_20px_-8px_rgba(45,30,15,0.28)]"
                                        >
                                            {/* Unfolded paper crease */}
                                            <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[#ede2cf]" />

                                            <div className="relative flex items-center justify-between">
                                                <span className="inline-flex items-center rounded-md border border-[#e3d5be] bg-[#f7f0e3] px-2 py-0.5 text-xs font-semibold text-[#6b543e]">
                                                    #{chit.chit_number}
                                                </span>
                                                <span className="text-[11px] font-medium tracking-wide text-[#2f6b47] uppercase">
                                                    Opened
                                                </span>
                                            </div>

                                            <div className="relative my-3 flex flex-1 items-center justify-center text-center">
                                                <span className="font-serif text-xl leading-snug text-[#23180f] sm:text-2xl">
                                                    {chit.name}
                                                </span>
                                            </div>

                                            <div className="relative text-center text-[11px] text-[#8a7560] opacity-0 transition group-hover:opacity-100">
                                                Tap to enlarge
                                            </div>
                                        </button>
                                    );
                                }

                                return (
                                    <button
                                        key={chit.id}
                                        type="button"
                                        onClick={() => openChit(chit)}
                                        disabled={openingId !== null || shuffling}
                                        className={`group relative flex min-h-40 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border border-[#d7c4a5] bg-gradient-to-b from-[#fffaf0] via-[#f8eedb] to-[#f1e1c4] p-4 shadow-[0_8px_16px_-6px_rgba(45,30,15,0.26)] transition duration-200 hover:rotate-0 hover:-translate-y-1.5 hover:shadow-[0_14px_24px_-8px_rgba(45,30,15,0.34)] disabled:cursor-wait disabled:opacity-70 ${tilt}`}
                                    >
                                        {/* Top folded paper flap */}
                                        <div
                                            aria-hidden="true"
                                            className="pointer-events-none absolute inset-x-0 top-0 h-8 border-b border-[#dfd0b6] bg-gradient-to-b from-[#efe0c4] to-[#f8eedb]"
                                            style={{
                                                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                                            }}
                                        />

                                        {/* Fold crease lines */}
                                        <div
                                            aria-hidden="true"
                                            className="pointer-events-none absolute inset-x-3 top-1/2 h-px border-t border-dashed border-[#dcc9aa]"
                                        />

                                        {/* Wax seal dot */}
                                        <div
                                            aria-hidden="true"
                                            className="mb-2 mt-3 h-3 w-3 rounded-full bg-[#9f2d20] shadow-inner ring-2 ring-[#f7ebd4]"
                                        />

                                        <span className="text-[11px] font-semibold tracking-widest text-[#7f6951] uppercase">
                                            Chit
                                        </span>
                                        <span className="mt-0.5 font-serif text-4xl font-normal tracking-tight text-[#2b1d12]">
                                            {chit.chit_number}
                                        </span>

                                        <span className="mt-2 text-[11px] font-medium text-[#8b7359] transition group-hover:text-[#9f2d20]">
                                            {isOpening ? 'Opening...' : 'Tap to open'}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {spotlightChit && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="spotlight-chit-name"
                    onClick={() => setSpotlightChit(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e140c]/60 p-4 backdrop-blur-xs"
                >
                    <div
                        onClick={(event) => event.stopPropagation()}
                        className="animate-chit-unfold relative w-full max-w-md overflow-hidden rounded-xl border border-[#dac8ac] bg-[#fffdf8] p-8 text-center shadow-2xl"
                    >
                        <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[#efe5d5]" />

                        <div className="relative">
                            <span className="inline-flex items-center rounded-full border border-[#e3c8c2] bg-[#fdf1ef] px-3 py-1 text-xs font-semibold tracking-wide text-[#9f2d20] uppercase">
                                Chit #{spotlightChit.chit_number}
                            </span>

                            <p className="mt-5 text-xs font-medium tracking-widest text-[#85705b] uppercase">
                                Revealed Name
                            </p>

                            <h2
                                id="spotlight-chit-name"
                                className="mt-2 font-serif text-4xl text-[#23180f] sm:text-5xl"
                            >
                                {spotlightChit.name}
                            </h2>

                            <button
                                type="button"
                                onClick={() => setSpotlightChit(null)}
                                className="mt-8 inline-flex cursor-pointer items-center justify-center rounded-xl bg-[#2c1f14] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#1e140c]"
                            >
                                Back to Chits
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
