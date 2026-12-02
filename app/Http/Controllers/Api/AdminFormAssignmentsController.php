<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Form;
use App\Models\FormHistory;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AdminFormAssignmentsController extends Controller
{
    /**
     * Roles permitidos para nuevas asignaciones de formularios.
     */
    private const ALLOWED_ASSIGNMENT_ROLES = [
        'Supervisor_Seguridad',
        'Formularios_Asistencia',
    ];

    /**
     * Devuelve los IDs de usuarios asignados a un formulario.
     */
    public function index(Form $form)
    {
        return response()->json([
            'user_ids' => $form->assignedUsers()
                ->pluck('users.id')
                ->map(fn ($id) => (int) $id)
                ->values(),
        ]);
    }

    protected function serializeFormSnapshot(Form $form): array
    {
        return [
            'title' => trim((string) $form->title),
            'status' => trim((string) $form->status),
        ];
    }

    protected function serializeUsersByIds(array $userIds): array
    {
        if (empty($userIds)) {
            return [];
        }

        $users = User::query()
            ->whereIn('id', $userIds)
            ->get(['id', 'name', 'email'])
            ->sortBy(fn ($user) => mb_strtolower((string) ($user->name ?? '')))
            ->values();

        return $users->map(function ($user) {
            return [
                'id' => (int) $user->id,
                'name' => $user->name,
                'email' => $user->email,
            ];
        })->all();
    }

    protected function createHistoryEntry(
        int $formId,
        ?int $actorId,
        string $action,
        array $snapshot,
        ?array $details = null
    ): void {
        FormHistory::create([
            'form_id' => $formId,
            'user_id' => $actorId,
            'action' => $action,
            'snapshot' => $snapshot,
            'details' => $details,
        ]);
    }

    /**
     * Guarda o reemplaza las asignaciones de usuarios para un formulario.
     *
     * Solo permite nuevas asignaciones a usuarios con alguno de los
     * roles autorizados, conservando las asignaciones existentes de
     * usuarios que posteriormente hayan perdido dichos roles.
     */
    public function store(Request $request, Form $form)
    {
        $data = $request->validate([
            'user_ids' => ['nullable', 'array'],
            'user_ids.*' => ['integer', 'exists:users,id'],
        ]);

        $userIds = collect($data['user_ids'] ?? [])
            ->map(fn ($id) => (int) $id)
            ->unique()
            ->values()
            ->all();

        $authUser = $request->user();

        DB::transaction(function () use ($form, $userIds, $authUser) {

            // Obtener las asignaciones actuales del formulario.
            $beforeIds = $form->assignedUsers()
                ->pluck('users.id')
                ->map(fn ($id) => (int) $id)
                ->values()
                ->all();

            // Obtener los usuarios que cuentan con al menos
            // uno de los roles permitidos.
            $eligibleIds = User::query()
                ->whereIn(
                    'id',
                    array_unique(array_merge($beforeIds, $userIds))
                )
                ->whereHas('roles', function ($query) {
                    $query->whereIn(
                        'name',
                        self::ALLOWED_ASSIGNMENT_ROLES
                    );
                })
                ->pluck('id')
                ->map(fn ($id) => (int) $id)
                ->all();

            // Identificar únicamente las nuevas asignaciones.
            $newIds = array_values(
                array_diff($userIds, $beforeIds)
            );

            // Identificar nuevas asignaciones no permitidas.
            $invalidIds = array_values(
                array_diff($newIds, $eligibleIds)
            );

            // Impedir nuevas asignaciones a usuarios que no
            // cuenten con alguno de los roles autorizados.
            if (!empty($invalidIds)) {
                throw ValidationException::withMessages([
                    'user_ids' => [
                        'Solo se pueden asignar usuarios con el rol Supervisor_Seguridad o Formularios_Asistencia.',
                    ],
                ]);
            }

            // Proteger las asignaciones existentes de usuarios
            // que posteriormente hayan perdido los roles permitidos.
            $protectedIds = array_values(
                array_diff($beforeIds, $eligibleIds)
            );

            // Combinar las asignaciones solicitadas con las
            // asignaciones existentes que deben conservarse.
            $finalIds = array_values(array_unique(
                array_merge($userIds, $protectedIds)
            ));

            // Guardar las asignaciones definitivas.
            $form->assignedUsers()->sync($finalIds);

            // Obtener las asignaciones después de guardar.
            $afterIds = $form->assignedUsers()
                ->pluck('users.id')
                ->map(fn ($id) => (int) $id)
                ->values()
                ->all();

            // Identificar usuarios agregados y eliminados.
            $addedIds = array_values(
                array_diff($afterIds, $beforeIds)
            );

            $removedIds = array_values(
                array_diff($beforeIds, $afterIds)
            );

            $snapshot = $this->serializeFormSnapshot($form->fresh());

            // Registrar las nuevas asignaciones en el historial.
            if (!empty($addedIds)) {
                $this->createHistoryEntry(
                    formId: (int) $form->id,
                    actorId: $authUser?->id,
                    action: 'assigned_users',
                    snapshot: $snapshot,
                    details: [
                        'users' => $this->serializeUsersByIds($addedIds),
                    ]
                );
            }

            // Registrar las desasignaciones en el historial.
            if (!empty($removedIds)) {
                $this->createHistoryEntry(
                    formId: (int) $form->id,
                    actorId: $authUser?->id,
                    action: 'unassigned_users',
                    snapshot: $snapshot,
                    details: [
                        'users' => $this->serializeUsersByIds($removedIds),
                    ]
                );
            }
        });

        return response()->json([
            'ok' => true,
            'message' => 'Asignaciones guardadas correctamente.',
            'user_ids' => $form->assignedUsers()
                ->pluck('users.id')
                ->map(fn ($id) => (int) $id)
                ->values(),
            'assignments_count' => $form->assignedUsers()->count(),
        ]);
    }
}
