<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\HasAcademicContext;
use App\Models\Announcement;
use App\Models\AppNotification;
use App\Models\AuditLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    use HasAcademicContext;

    public function index(Request $request): Response
    {
        $user = $request->user();
        $schoolId = $this->resolveSchoolId($request);

        $notifications = AppNotification::where('user_id', $user->id)
            ->latest('id')
            ->paginate(15);

        $announcements = Announcement::where('school_id', $schoolId)
            ->where('is_published', true)
            ->with('author:id,name')
            ->latest('published_at')
            ->take(10)
            ->get();

        return Inertia::render('notifications/index', [
            'notifications' => $notifications,
            'announcements' => $announcements,
        ]);
    }

    public function markRead(Request $request, AppNotification $notification): RedirectResponse
    {
        if ($notification->user_id === $request->user()->id) {
            $notification->update(['read_at' => now()]);
        }

        return back();
    }

    public function markAllRead(Request $request): RedirectResponse
    {
        AppNotification::where('user_id', $request->user()->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return back()->with('success', 'Semua notifikasi ditandai sudah dibaca.');
    }

    public function storeAnnouncement(Request $request): RedirectResponse
    {
        $schoolId = $this->resolveSchoolId($request);
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content' => ['required', 'string'],
            'target_role' => ['nullable', 'string', 'max:50'],
        ]);

        Announcement::create([
            'school_id' => $schoolId,
            'author_id' => $request->user()->id,
            'title' => $validated['title'],
            'content' => $validated['content'],
            'target_role' => $validated['target_role'] ?? null,
            'is_published' => true,
            'published_at' => now(),
        ]);

        return back()->with('success', 'Pengumuman berhasil dipublikasikan.');
    }

    public function auditLogs(Request $request): Response
    {
        $search = $request->string('search')->toString();

        $logs = AuditLog::with('user:id,name,email')
            ->when($search, fn ($q) => $q->where('action', 'like', "%{$search}%"))
            ->latest('created_at')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('system/audit-logs', [
            'logs' => $logs,
            'filters' => ['search' => $search],
        ]);
    }
}
