import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  apiGet,
  apiPost,
  apiPut,
  apiDelete,
} from "../../services/api";

const DAYS = [
  ["lunes", "Lunes"],
  ["martes", "Martes"],
  ["miercoles", "Miércoles"],
  ["jueves", "Jueves"],
  ["viernes", "Viernes"],
  ["sabado", "Sábado"],
  ["domingo", "Domingo"],
];

const EMPTY_FORM = {
  nombre: "",
  descripcion: "",
  hora_inicio: "06:00",
  hora_fin: "20:00",
  horas_jornada: "8.00",
  minutos_comida: "60",
  comida_cuenta_jornada: false,

  lunes: true,
  martes: true,
  miercoles: true,
  jueves: true,
  viernes: true,
  sabado: true,
  domingo: false,

  vigente_desde: "",
  vigente_hasta: "",
  activo: true,
};

export default function AdminControlAcceso() {
  const [err, setErr] = useState("");

  /*
  |--------------------------------------------------------------------------
  | Usuario / permisos
  |--------------------------------------------------------------------------
  */

  const getStoredUser = () => {
    try {
      return JSON.parse(
        localStorage.getItem("user") ||
          "null"
      );
    } catch {
      return null;
    }
  };

  const normalizeRoles = (user) => {
    if (!user) return [];

    const rolesFromArray =
      Array.isArray(user.roles)
        ? user.roles
            .map((r) =>
              typeof r === "string"
                ? r
                : r?.name
            )
            .filter(Boolean)
        : [];

    const roleSingle = user.role
      ? [
          typeof user.role === "string"
            ? user.role
            : user.role?.name,
        ].filter(Boolean)
      : [];

    return [
      ...new Set([
        ...rolesFromArray,
        ...roleSingle,
      ]),
    ];
  };

  const normalizePermissions = (
    user
  ) => {
    if (!user) return [];

    const directPermissions =
      Array.isArray(user.permissions)
        ? user.permissions
            .map((p) =>
              typeof p === "string"
                ? p
                : p?.name
            )
            .filter(Boolean)
        : [];

    return [
      ...new Set(directPermissions),
    ];
  };

  const me = getStoredUser();

  const isAdmin =
    !!me?.is_admin ||
    normalizeRoles(me).some(
      (r) =>
        String(r).toLowerCase() ===
        "administrador"
    );

  const hasPermission = (
    permission
  ) => {
    if (isAdmin) return true;

    return normalizePermissions(
      me
    ).includes(permission);
  };

  const canCreate =
    hasPermission("turnos.create");
  
  const canEdit =
    hasPermission("turnos.edit");
  
  const canReassign = canEdit && hasPermission("usuarios.edit");

  const canDelete =
    hasPermission("turnos.delete");
  
  const canViewHistory =
    hasPermission("turnos.view");
  
  const canView =
    hasPermission("turnos.view");

  const canShowActionsColumn =
    canView || canEdit || canDelete;

  /*
  |--------------------------------------------------------------------------
  | Toast
  |--------------------------------------------------------------------------
  */

  const [toast, setToast] =
    useState(null);

  const toastTimer =
    useRef(null);

  const showToast = (
    type,
    text
  ) => {
    setToast({
      type,
      text,
    });

    if (toastTimer.current) {
      clearTimeout(
        toastTimer.current
      );
    }

    toastTimer.current =
      setTimeout(
        () => setToast(null),
        3000
      );
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) {
        clearTimeout(
          toastTimer.current
        );
      }
    };
  }, []);

  /*
  |--------------------------------------------------------------------------
  | Listado
  |--------------------------------------------------------------------------
  */

  const [rows, setRows] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [qDraft, setQDraft] =
    useState("");

  const [q, setQ] =
    useState("");

  const [perPage, setPerPage] =
    useState(25);

  const [page, setPage] =
    useState(1);

  /*
   * Por ahora la API devuelve todos los turnos.
   * La paginación la hacemos en React.
   */
  const filteredRows =
    useMemo(() => {
      const search = q
        .trim()
        .toLowerCase();

      if (!search) {
        return rows;
      }

      return rows.filter((row) => {
        const nombre = String(
          row?.nombre || ""
        ).toLowerCase();

        const descripcion = String(
          row?.descripcion || ""
        ).toLowerCase();

        return (
          nombre.includes(search) ||
          descripcion.includes(search)
        );
      });
    }, [rows, q]);

  const total =
    filteredRows.length;

  const lastPage = Math.max(
    1,
    Math.ceil(
      total / perPage
    )
  );

  const currentPage = Math.min(
    page,
    lastPage
  );

  const visibleRows =
    useMemo(() => {
      const start =
        (currentPage - 1) *
        perPage;

      return filteredRows.slice(
        start,
        start + perPage
      );
    }, [
      filteredRows,
      currentPage,
      perPage,
    ]);

  const canPrev =
    currentPage > 1;

  const canNext =
    currentPage < lastPage;

  const searchRef =
    useRef(null);

  const searchWasFocusedRef =
    useRef(false);

  const rememberFocus = () => {
    searchWasFocusedRef.current =
      true;
  };

  /*
  |--------------------------------------------------------------------------
  | Formulario
  |--------------------------------------------------------------------------
  */

  // Un único formulario para datos generales y jornadas semanales.
  const todayLocalDate = () => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Mexico_City", year: "numeric", month: "2-digit", day: "2-digit",
    }).formatToParts(new Date());
    const get = (type) => parts.find((part) => part.type === type)?.value;
    return `${get("year")}-${get("month")}-${get("day")}`;
  };

  const makeWeeklyRows = (base) => DAYS.map(([key, dia_nombre], i) => ({
    dia_semana: i + 1,
    dia_nombre,
    laborable: !!base[key],
    hora_inicio: String(base.hora_inicio || "06:00").slice(0, 5),
    hora_fin: String(base.hora_fin || "20:00").slice(0, 5),
    horas_jornada: String(base.horas_jornada ?? "8.00"),
    minutos_comida: String(base.minutos_comida ?? 60),
    comida_cuenta_jornada: !!base.comida_cuenta_jornada,
  }));

  const normalizeWeeklyRows = (rows) => rows.map((dia) => ({
    dia_semana: Number(dia.dia_semana),
    laborable: !!dia.laborable,
    hora_inicio: dia.laborable ? String(dia.hora_inicio || "").slice(0, 5) : null,
    hora_fin: dia.laborable ? String(dia.hora_fin || "").slice(0, 5) : null,
    horas_jornada: dia.laborable ? Number(dia.horas_jornada) : null,
    minutos_comida: dia.laborable ? Number(dia.minutos_comida) : 0,
    comida_cuenta_jornada: !!dia.laborable && Number(dia.minutos_comida) > 0 && !!dia.comida_cuenta_jornada,
  }));

  const [weeklyRows, setWeeklyRows] = useState(() => makeWeeklyRows(EMPTY_FORM));
  const [weeklyOriginal, setWeeklyOriginal] = useState("");
  const [weeklyDate, setWeeklyDate] = useState("");
  const [weeklyLoading, setWeeklyLoading] = useState(false);
  const [weeklyError, setWeeklyError] = useState("");
  const [weeklyLastDate, setWeeklyLastDate] = useState("");

  const cambiarHorarioDia = (indice, campo, valor) => {
    setWeeklyRows((anterior) => anterior.map((dia, i) =>
      i === indice ? { ...dia, [campo]: valor } : dia
    ));
    setWeeklyError("");
  };

  const weeklyChanged = JSON.stringify(normalizeWeeklyRows(weeklyRows)) !== weeklyOriginal;

  const [openForm, setOpenForm] =
    useState(false);

  const [formMode, setFormMode] =
    useState("create");

  const [editingId, setEditingId] =
    useState(null);

  const [form, setForm] =
    useState({
      ...EMPTY_FORM,
    });

  const [saving, setSaving] =
    useState(false);

  const [
    deletingId,
    setDeletingId,
  ] = useState(null);

  const [
    fieldErrors,
    setFieldErrors,
  ] = useState({});

  const [
    openHistoryModal,
    setOpenHistoryModal,
  ] = useState(false);
  
  const [
    historyTurno,
    setHistoryTurno,
  ] = useState(null);
  
  const [
    historyLoading,
    setHistoryLoading,
  ] = useState(false);
  
  const [
    historyItems,
    setHistoryItems,
  ] = useState([]);
  
  const [
    historyError,
    setHistoryError,
  ] = useState("");

  const [retireTurno, setRetireTurno] = useState(null);
  const [retireName, setRetireName] = useState("");
  const [retireDate, setRetireDate] = useState("");
  const [retireSaving, setRetireSaving] = useState(false);
  const [retireError, setRetireError] = useState("");
  const isRetired = (row) => row?.nombre_historico != null;

  const [massOpen, setMassOpen] = useState(false);
  const [massForm, setMassForm] = useState({ origen: "", destino: "", desde: "" });
  const [massPreview, setMassPreview] = useState(null);
  const [massSelected, setMassSelected] = useState([]);
  const [massFilters, setMassFilters] = useState({ empresa: "", unidad: "", tipo: "", activo: "", buscar: "" });
  const [massBusy, setMassBusy] = useState(false);
  const [massError, setMassError] = useState("");
  const [massConfirm, setMassConfirm] = useState(false);
  const [massResult, setMassResult] = useState(null);
  const massLock = useRef(false);

  const [historyWeeklyVersions, setHistoryWeeklyVersions] = useState([]);
  const [historyExpanded, setHistoryExpanded] = useState({});

  /*
  |--------------------------------------------------------------------------
  | Carga
  |--------------------------------------------------------------------------
  */

  const load = async () => {
    setErr("");
    setLoading(true);

    try {
      const data =
        await apiGet(
          "/admin/turnos"
        );

      setRows(
        Array.isArray(
          data?.turnos
        )
          ? data.turnos
          : []
      );
    } catch (e) {
      setErr(
        e?.message ||
          "Error cargando turnos."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!err) {
      return undefined;
    }
  
    const timer =
      window.setTimeout(
        () => {
          setErr("");
        },
        5000
      );
  
    return () =>
      window.clearTimeout(timer);
  }, [err]);

  useEffect(() => {
    const timer =
      setTimeout(() => {
        setPage(1);
        setQ(qDraft);
      }, 350);

    return () =>
      clearTimeout(timer);
  }, [qDraft]);

  useEffect(() => {
    if (
      page > lastPage
    ) {
      setPage(lastPage);
    }
  }, [
    page,
    lastPage,
  ]);

  /*
  |--------------------------------------------------------------------------
  | Formulario
  |--------------------------------------------------------------------------
  */

  const resetForm = () => {
    setEditingId(null);

    setForm({
      ...EMPTY_FORM,
    });

    setFieldErrors({});
    setErr("");
  };

  const openCreate = () => {
    if (!canCreate) {
      setErr(
        "No tienes permiso para crear turnos."
      );
      return;
    }

    resetForm();
    setWeeklyRows(makeWeeklyRows(EMPTY_FORM));
    setWeeklyOriginal("");
    setWeeklyDate("");
    setWeeklyError("");
    setWeeklyLastDate("");

    setFormMode(
      "create"
    );

    setOpenForm(true);
  };

  const normalizeTimeForInput = (
    value
  ) => {
    if (!value) return "";

    return String(value).slice(
      0,
      5
    );
  };

  const normalizeDateForInput = (
    value
  ) => {
    if (!value) return "";

    return String(value).slice(
      0,
      10
    );
  };

  const openEdit = async (row) => {
    if (isRetired(row)) {
      setErr("Este turno está retirado y su configuración histórica está protegida.");
      return;
    }
    if (!canEdit) {
      setErr(
        "No tienes permiso para editar turnos."
      );
      return;
    }

    resetForm();
    setWeeklyRows(makeWeeklyRows(EMPTY_FORM));
    setWeeklyOriginal("");
    setWeeklyDate("");
    setWeeklyError("");
    setWeeklyLastDate("");

    setFormMode(
      "edit"
    );

    setEditingId(row.id);

    setForm({
      nombre:
        row.nombre || "",

      descripcion:
        row.descripcion || "",

      hora_inicio:
        normalizeTimeForInput(
          row.hora_inicio
        ),

      hora_fin:
        normalizeTimeForInput(
          row.hora_fin
        ),

      horas_jornada:
        row.horas_jornada ??
        "8.00",

      minutos_comida:
        row.minutos_comida ??
        0,

      comida_cuenta_jornada:
        !!row.comida_cuenta_jornada,

      lunes: !!row.lunes,
      martes: !!row.martes,
      miercoles:
        !!row.miercoles,
      jueves: !!row.jueves,
      viernes:
        !!row.viernes,
      sabado: !!row.sabado,
      domingo:
        !!row.domingo,

      vigente_desde:
        normalizeDateForInput(
          row.vigente_desde
        ),

      vigente_hasta:
        normalizeDateForInput(
          row.vigente_hasta
        ),

      activo: !!row.activo,
    });

    setWeeklyRows(makeWeeklyRows(row));
    setWeeklyOriginal("");
    setWeeklyDate(todayLocalDate());
    setWeeklyLastDate("");
    setWeeklyError("");
    setOpenForm(true);
    setWeeklyLoading(true);
    try {
      const data = await apiGet(`/admin/turnos/${row.id}/horario-semanal`);
      const values = (data.horarios || []).map((dia) => ({
        dia_semana: dia.dia_semana,
        dia_nombre: dia.dia_nombre,
        laborable: !!dia.laborable,
        hora_inicio: String(dia.hora_inicio || row.hora_inicio || "").slice(0, 5),
        hora_fin: String(dia.hora_fin || row.hora_fin || "").slice(0, 5),
        horas_jornada: String(dia.horas_jornada ?? row.horas_jornada ?? ""),
        minutos_comida: String(dia.minutos_comida ?? row.minutos_comida ?? 0),
        comida_cuenta_jornada: !!dia.comida_cuenta_jornada,
      }));
      if (values.length !== 7) throw new Error("No se recibieron los siete días.");
      setWeeklyRows(values);
      setWeeklyOriginal(JSON.stringify(normalizeWeeklyRows(values)));
      const fechas = data.fechas_programadas || [];
      setWeeklyLastDate(fechas.length ? [...fechas].sort().at(-1).slice(0, 10) : "");
    } catch (e) {
      setWeeklyError(e?.message || "No se pudo consultar el horario semanal.");
    } finally {
      setWeeklyLoading(false);
    }
  };

  const closeModal = () => {
    setOpenForm(false);
    setSaving(false);
    setErr("");
    setFieldErrors({});
  };

  const closeHistoryModal = () => {
    setOpenHistoryModal(false);
    setHistoryTurno(null);
    setHistoryItems([]);
    setHistoryError("");
    setHistoryLoading(false);
    setHistoryWeeklyVersions([]);
    setHistoryExpanded({});
  };
  
  const openHistory = async (row) => {
    if (!canViewHistory) {
      setErr(
        "No tienes permiso para ver el historial de turnos."
      );
      return;
    }
  
    setHistoryTurno(row);
    setHistoryItems([]);
    setHistoryWeeklyVersions([]);
    setHistoryExpanded({});
    setHistoryError("");
    setOpenHistoryModal(true);
    setHistoryLoading(true);
  
    try {
      const data =
        await apiGet(
          `/admin/turnos/${row.id}/history`
        );
  
      setHistoryItems(
        Array.isArray(data?.history)
          ? data.history
          : []
      );
      setHistoryWeeklyVersions(Array.isArray(data?.horarios_versiones) ? data.horarios_versiones : []);
    } catch (e) {
      setHistoryError(
        e?.message ||
          "Error cargando el historial del turno."
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  const setField = (
    field,
    value
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    setFieldErrors(
      (prev) => ({
        ...prev,
        [field]: "",
        dias: "",
      })
    );
  };

  /*
  |--------------------------------------------------------------------------
  | Validación frontend
  |--------------------------------------------------------------------------
  */

  const validateForm = () => {
    const errors = {};

    if (
      !form.nombre.trim()
    ) {
      errors.nombre =
        "El nombre del turno es obligatorio.";
    }

    if (!form.hora_inicio) {
      errors.hora_inicio =
        "La hora de inicio es obligatoria.";
    }

    if (!form.hora_fin) {
      errors.hora_fin =
        "La hora final es obligatoria.";
    }

    const horas = Number(
      form.horas_jornada
    );

    if (
      !Number.isFinite(horas) ||
      horas <= 0 ||
      horas > 24
    ) {
      errors.horas_jornada =
        "Indica una jornada válida.";
    }

    const minutos = Number(
      form.minutos_comida
    );

    if (
      !Number.isInteger(
        minutos
      ) ||
      minutos < 0 ||
      minutos > 600
    ) {
      errors.minutos_comida =
        "Indica minutos de comida válidos.";
    }

    if (
      !form.vigente_desde
    ) {
      errors.vigente_desde =
        "La fecha de inicio de vigencia es obligatoria.";
    }

    if (
      form.vigente_hasta &&
      form.vigente_desde &&
      form.vigente_hasta <
        form.vigente_desde
    ) {
      errors.vigente_hasta =
        "La vigencia final no puede ser anterior a la inicial.";
    }

    const hasDay = weeklyRows.some((dia) => !!dia.laborable);

    if (!hasDay) {
      errors.dias =
        "Selecciona al menos un día laborable.";
    }

    if (weeklyLoading || weeklyRows.length !== 7 || (formMode === "edit" && !weeklyOriginal)) {
      errors.horarios = "Espera a que termine de cargar el horario semanal.";
    } else {
      const normalized = normalizeWeeklyRows(weeklyRows);
      if (!normalized.some((dia) => dia.laborable)) {
        errors.horarios = "Selecciona al menos un día laborable.";
      }
      for (const dia of normalized) {
        if (!dia.laborable) continue;
        if (!dia.hora_inicio || !dia.hora_fin || !Number.isFinite(dia.horas_jornada) ||
            dia.horas_jornada < 0.25 || dia.horas_jornada > 24 ||
            !Number.isInteger(dia.minutos_comida) || dia.minutos_comida < 0 || dia.minutos_comida > 600) {
          errors.horarios = `Revisa la jornada y comida del ${DAYS[dia.dia_semana - 1]?.[1]}.`;
          break;
        }
      }
      if (formMode === "edit" && weeklyChanged &&
          (!weeklyDate || weeklyDate < todayLocalDate() ||
           (weeklyLastDate && weeklyDate <= weeklyLastDate))) {
        errors.aplicar_desde = "La nueva vigencia debe ser hoy o posterior y después de la última versión programada.";
      }
    }
    setWeeklyError(errors.horarios || errors.aplicar_desde || "");

    setFieldErrors(
      errors
    );

    if (
      Object.keys(errors)
        .length > 0
    ) {
      setErr(
        Object.values(
          errors
        )[0]
      );

      return false;
    }

    return true;
  };

  /*
  |--------------------------------------------------------------------------
  | Guardar
  |--------------------------------------------------------------------------
  */

  const submit = async (e) => {
    e.preventDefault();

    setErr("");

    if (
      formMode === "create" &&
      !canCreate
    ) {
      setErr(
        "No tienes permiso para crear turnos."
      );
      return;
    }

    if (
      formMode === "edit" &&
      !canEdit
    ) {
      setErr(
        "No tienes permiso para editar turnos."
      );
      return;
    }

    if (!validateForm()) {
      return;
    }

    setSaving(true);

    try {
      const payload = {
        nombre:
          form.nombre.trim(),

        descripcion:
          form.descripcion.trim() ||
          null,

        hora_inicio:
          form.hora_inicio,

        hora_fin:
          form.hora_fin,

        horas_jornada:
          Number(
            form.horas_jornada
          ),

        minutos_comida:
          Number(
            form.minutos_comida
          ),

        comida_cuenta_jornada:
          !!form.comida_cuenta_jornada,

        lunes:
          !!form.lunes,

        martes:
          !!form.martes,

        miercoles:
          !!form.miercoles,

        jueves:
          !!form.jueves,

        viernes:
          !!form.viernes,

        sabado:
          !!form.sabado,

        domingo:
          !!form.domingo,

        vigente_desde:
          form.vigente_desde,

        vigente_hasta:
          form.vigente_hasta ||
          null,

        activo:
          !!form.activo,
      };

      const horarios = normalizeWeeklyRows(weeklyRows);
      if (formMode === "create") {
        // Campos base para compatibilidad con código antiguo y turnos sin versión.
        const primero = horarios.find((dia) => dia.laborable);
        payload.hora_inicio = primero.hora_inicio;
        payload.hora_fin = primero.hora_fin;
        payload.horas_jornada = primero.horas_jornada;
        payload.minutos_comida = primero.minutos_comida;
        payload.comida_cuenta_jornada = primero.comida_cuenta_jornada;
        DAYS.forEach(([clave], i) => { payload[clave] = horarios[i].laborable; });
        payload.horarios = horarios;
      } else if (weeklyChanged) {
        payload.horarios = horarios;
        payload.aplicar_desde = weeklyDate;
      }

      if (
        formMode ===
        "create"
      ) {
        await apiPost(
          "/admin/turnos",
          payload
        );

        showToast(
          "success",
          "✅ Turno creado correctamente"
        );
      } else {
        await apiPut(
          `/admin/turnos/${editingId}`,
          payload
        );

        showToast(
          "info",
          "✏️ Turno actualizado correctamente"
        );
      }

      closeModal();
      await load();
    } catch (e2) {
      setErr(
        e2?.message ||
          "Error guardando turno."
      );
    } finally {
      setSaving(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Eliminar
  |--------------------------------------------------------------------------
  */

  const remove = async (
    row
  ) => {
    if (isRetired(row)) {
      setErr("No se puede eliminar un turno retirado.");
      return;
    }
    if (!canDelete) {
      setErr(
        "No tienes permiso para eliminar turnos."
      );
      return;
    }

    const ok =
      window.confirm(
        `¿Eliminar el turno "${row.nombre}"?`
      );

    if (!ok) return;

    setErr("");
    setDeletingId(
      row.id
    );

    try {
      await apiDelete(
        `/admin/turnos/${row.id}`
      );

      showToast(
        "danger",
        "🗑️ Turno eliminado"
      );

      await load();
    } catch (e) {
      setErr(
        e?.message ||
          "Error eliminando turno."
      );
    } finally {
      setDeletingId(null);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Formatos
  |--------------------------------------------------------------------------
  */

  const lastElapsedDate = () => {
    const date = new Date(`${todayLocalDate()}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() - 1);
    return date.toISOString().slice(0, 10);
  };

  const maxRetireDate = (row) => {
    const last = lastElapsedDate();
    const end = normalizeDateForInput(row?.vigente_hasta);
    return end && end < last ? end : last;
  };

  const openRetire = (row) => {
    if (!canEdit || isRetired(row)) return;
    setRetireTurno(row);
    setRetireName(`${row.nombre} Pasado`);
    const max = maxRetireDate(row);
    setRetireDate(normalizeDateForInput(row.vigente_desde) > max ? "" : max);
    setRetireError("");
  };

  const closeRetire = () => {
    if (retireSaving) return;
    setRetireTurno(null);
    setRetireError("");
  };

  const submitRetire = async (e) => {
    e.preventDefault();
    if (!retireTurno || !canEdit || isRetired(retireTurno) || retireSaving) return;
    const nombre = retireName.trim();
    const min = normalizeDateForInput(retireTurno.vigente_desde);
    if (!nombre || nombre.length > 100 || nombre === retireTurno.nombre) {
      setRetireError("Indica un nombre diferente al actual, de hasta 100 caracteres.");
      return;
    }
    if (!retireDate || (min && retireDate < min) || retireDate > maxRetireDate(retireTurno)) {
      setRetireError("La fecha de cierre debe estar dentro de la vigencia original y haber transcurrido.");
      return;
    }
    setRetireError("");
    setRetireSaving(true);
    try {
      const data = await apiPost(`/admin/turnos/${retireTurno.id}/retirar`, {
        nombre,
        vigente_hasta: retireDate,
      });
      setRetireTurno(null);
      showToast("success", data?.message || "Turno retirado correctamente.");
      await load();
    } catch (error) {
      setRetireError(error?.message || "No se pudo retirar el turno.");
    } finally {
      setRetireSaving(false);
    }
  };

  // Reasignación: la API devuelve todas las asignaciones del origen para la fecha.
  // Los filtros locales no cambian los datos ni seleccionan empleados implícitamente.
  const massRows = massPreview?.colaboradores || [];
  const massOptions = (id, name) => [...new Map(massRows.filter(r => r[id] != null)
    .map(r => [String(r[id]), r[name] || `ID ${r[id]}`])).entries()]
    .sort((a,b) => a[1].localeCompare(b[1], "es"));
  const massVisible = massRows.filter(r => {
    const f = massFilters;
    const search = f.buscar.trim().toLocaleLowerCase("es");
    return (!f.empresa || String(r.empresa_id) === f.empresa) &&
      (!f.unidad || String(r.unidad_servicio_id) === f.unidad) &&
      (!f.tipo || r.tipo_trabajo === f.tipo) &&
      (!f.activo || String(Number(!!r.activo)) === f.activo) &&
      (!search || `${r.nombre || ""} ${r.usuario || ""}`.toLocaleLowerCase("es").includes(search));
  });
  const massEligible = massVisible.filter(r => r.seleccionable === true);
  const massChosen = massRows.filter(r => r.seleccionable === true && massSelected.includes(r.asignacion_id));
  const massDestinations = rows.filter(r => r.activo && !isRetired(r) && String(r.id) !== massForm.origen &&
    (!massForm.desde || ((!r.vigente_desde || normalizeDateForInput(r.vigente_desde) <= massForm.desde) &&
    (!r.vigente_hasta || normalizeDateForInput(r.vigente_hasta) >= massForm.desde))));
  const massLabel = r => `${r.nombre} (ID: ${r.id}) · Desde ${formatDate(r.vigente_desde)}${r.vigente_hasta ? ` hasta ${formatDate(r.vigente_hasta)}` : ""}`;
  const massPayload = () => ({ turno_origen_id: Number(massForm.origen), turno_destino_id: Number(massForm.destino), aplicar_desde: massForm.desde });
  const massResetFilters = () => setMassFilters({ empresa: "", unidad: "", tipo: "", activo: "", buscar: "" });
  const openMass = () => {
    if (!canReassign || massLock.current) return;
    setMassForm({ origen: "", destino: "", desde: todayLocalDate() });
    setMassPreview(null); setMassSelected([]); massResetFilters();
    setMassConfirm(false); setMassError(""); setMassResult(null); setMassOpen(true);
  };
  const closeMass = () => {
    if (massLock.current) return;
    setMassOpen(false); setMassConfirm(false); setMassError("");
  };
  const changeMass = (key, value) => {
    if (massLock.current) return;
    setMassForm(prev => ({ ...prev, [key]: value, ...(key === "origen" || key === "desde" ? { destino: "" } : {}) }));
    setMassPreview(null); setMassSelected([]); setMassConfirm(false); setMassError(""); setMassResult(null); massResetFilters();
  };
  const previewMass = async () => {
    if (!canReassign || massLock.current) return;
    if (!massForm.origen || !massForm.destino || !massForm.desde || massForm.desde < todayLocalDate() || !massDestinations.some(r => String(r.id) === massForm.destino)) {
      setMassError("Selecciona origen, destino vigente y una fecha actual o futura."); return;
    }
    massLock.current = true; setMassBusy(true); setMassError(""); setMassPreview(null); setMassSelected([]); setMassConfirm(false); setMassResult(null); massResetFilters();
    try {
      const data = await apiPost("/admin/turnos/reasignacion/previsualizar", massPayload());
      if (!Array.isArray(data?.colaboradores)) throw new Error("La API no devolvió la lista de colaboradores.");
      setMassPreview(data);
    } catch (e) { setMassError(e?.message || "No se pudo consultar la reasignación."); }
    finally { massLock.current = false; setMassBusy(false); }
  };
  const applyMass = async () => {
    if (!canReassign || !massConfirm || !massPreview || !massChosen.length || massLock.current) return;
    if (massChosen.length > 2000) { setMassError("Selecciona como máximo 2,000 asignaciones por operación."); return; }
    massLock.current = true; setMassBusy(true); setMassError("");
    try {
      const data = await apiPost("/admin/turnos/reasignacion/aplicar", {
        ...massPayload(), seleccion: massChosen.map(r => ({ asignacion_id: r.asignacion_id, version: r.version }))
      });
      setMassResult(data); setMassPreview(null); setMassSelected([]); setMassConfirm(false);
      showToast("success", data?.message || "Reasignación realizada correctamente.");
      await load();
    } catch (e) {
      setMassError(e?.message || "No se pudo aplicar la reasignación. Consulta nuevamente antes de reintentar.");
      setMassConfirm(false); setMassPreview(null); setMassSelected([]);
    } finally { massLock.current = false; setMassBusy(false); }
  };

  const formatTime = (
    value
  ) => {
    if (!value) return "—";

    return String(value).slice(
      0,
      5
    );
  };

  const formatDate = (
    value
  ) => {
    if (!value) return "—";

    const raw =
      String(value).slice(
        0,
        10
      );

    const parts =
      raw.split("-");

    if (
      parts.length !== 3
    ) {
      return raw;
    }

    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  };

  const formatHistoryDateTime = (
    value
  ) => {
    if (!value) return "—";
  
    const raw =
      String(value);
  
    const [
      datePart,
      timePart = "",
    ] = raw.split(" ");
  
    const parts =
      datePart.split("-");
  
    if (
      parts.length !== 3
    ) {
      return raw;
    }
  
    return (
      `${parts[2]}/${parts[1]}/${parts[0]}` +
      (timePart
        ? ` ${timePart}`
        : "")
    );
  };
  
  const historyFieldLabel = (
    field
  ) => {
    const labels = {
      horario_semanal: "Horario semanal",
      nombre_historico: "Nombre histórico",
      nombre:
        "Nombre",
  
      descripcion:
        "Descripción",
  
      hora_inicio:
        "Hora inicio",
  
      hora_fin:
        "Hora final",
  
      horas_jornada:
        "Horas de jornada",
  
      minutos_comida:
        "Minutos de comida",
  
      comida_cuenta_jornada:
        "Tiempo de comida",
  
      lunes:
        "Lunes",
  
      martes:
        "Martes",
  
      miercoles:
        "Miércoles",
  
      jueves:
        "Jueves",
  
      viernes:
        "Viernes",
  
      sabado:
        "Sábado",
  
      domingo:
        "Domingo",
  
      vigente_desde:
        "Vigente desde",
  
      vigente_hasta:
        "Vigente hasta",
  
      activo:
        "Estado",
    };
  
    return (
      labels[field] ||
      field
    );
  };
  
  const historyValue = (
    field,
    value
  ) => {
    if (
      value === null ||
      value === undefined ||
      value === ""
    ) {
      return "—";
    }
  
    if (
      field === "hora_inicio" ||
      field === "hora_fin"
    ) {
      return formatTime(value);
    }
  
    if (
      field === "vigente_desde" ||
      field === "vigente_hasta"
    ) {
      return formatDate(value);
    }
  
    if (
      field === "horas_jornada"
    ) {
      return `${Number(value).toFixed(
        2
      )} h`;
    }
  
    if (
      field === "minutos_comida"
    ) {
      return `${value} min`;
    }
  
    if (
      field ===
      "comida_cuenta_jornada"
    ) {
      return value
        ? "Cuenta en jornada"
        : "Se descuenta";
    }
  
    if (
      field === "activo"
    ) {
      return value
        ? "Activo"
        : "Inactivo";
    }
  
    if (
      [
        "lunes",
        "martes",
        "miercoles",
        "jueves",
        "viernes",
        "sabado",
        "domingo",
      ].includes(field)
    ) {
      return value
        ? "Sí"
        : "No";
    }
  
    if (field === "horario_semanal") {
      return typeof value === "string" ? value : JSON.stringify(value);
    }
    if (
      typeof value ===
      "boolean"
    ) {
      return value
        ? "Sí"
        : "No";
    }
  
    return String(value);
  };
  
  const historyActionInfo = (
    action
  ) => {
    if (
      action === "created"
    ) {
      return {
        label: "Creado",
        color: "#166534",
        background: "#ecfdf5",
        border: "#86efac",
      };
    }
  
    if (
      action === "deleted"
    ) {
      return {
        label: "Eliminado",
        color: "#b91c1c",
        background: "#fef2f2",
        border: "#fecaca",
      };
    }
  
    return {
      label: "Modificado",
      color: "#1d4ed8",
      background: "#eff6ff",
      border: "#93c5fd",
    };
  };

  // El histórico puede contener JSON (creaciones nuevas), o registros
  // anteriores sin horarios. Nunca mostramos JSON crudo al administrador.
  const parseHistoryWeek = (value) => {
    try {
      const parsed = typeof value === "string" ? JSON.parse(value) : value;
      return Array.isArray(parsed) ? parsed : null;
    } catch { return null; }
  };

  const historyDayName = (num) => DAYS[Number(num) - 1]?.[1] || `Día ${num}`;
  const normalizedHistoryWeek = (days) => Array.isArray(days)
    ? [...days].sort((a, b) => Number(a.dia_semana) - Number(b.dia_semana))
    : [];
  const historyDayFields = [
    ["laborable", "Día laborable"], ["hora_inicio", "Entrada"],
    ["hora_fin", "Salida"], ["horas_jornada", "Jornada"],
    ["minutos_comida", "Comida"], ["comida_cuenta_jornada", "Comida cuenta"],
  ];
  const displayHistoryDay = (day, field) => {
    if (!day) return "—";
    if (field === "laborable") return day.laborable ? "Sí" : "No";
    if (!day.laborable) return "—";
    if (field === "hora_inicio" || field === "hora_fin") return day[field] ? String(day[field]).slice(0, 5) : "—";
    if (field === "horas_jornada") return day[field] == null ? "—" : `${Number(day[field]).toLocaleString("es-MX", { maximumFractionDigits: 2 })} h`;
    if (field === "minutos_comida") return `${day[field] ?? 0} min`;
    if (field === "comida_cuenta_jornada") return day.minutos_comida > 0 ? (day[field] ? "Sí" : "No") : "No aplica";
    return String(day[field] ?? "—");
  };
  const changedHistoryDayFields = (a, b) => historyDayFields.filter(([key]) => {
    const av = displayHistoryDay(a, key);
    const bv = displayHistoryDay(b, key);
    return av !== bv;
  });
  const historyVersionDate = (value) => {
    const text = typeof value === "string" ? value : value?.after;
    const match = String(text ?? "").match(/\d{4}-\d{2}-\d{2}/);
    return match?.[0] || null;
  };
  const getHistoryWeeklyChange = (value) => {
    const fecha = historyVersionDate(value);
    if (!fecha) return { fecha: null, before: null, after: null };
    const pos = historyWeeklyVersions.findIndex((v) => String(v.vigente_desde).slice(0,10) === fecha);
    if (pos < 0) return { fecha, before: null, after: null };
    return {
      fecha,
      before: pos > 0 ? historyWeeklyVersions[pos - 1].horarios : null,
      after: historyWeeklyVersions[pos].horarios,
    };
  };

  const HistoryWeekTable = ({ week }) => (
    <div style={{ overflowX: "auto", border: "1px solid #e2e8f0", borderRadius: 12 }}>
      <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 590, fontSize: 12 }}>
        <thead><tr style={{ background: "#f1f5f9" }}>
          {["Día", "Horario", "Jornada", "Comida", "Condición"].map(col =>
            <th key={col} style={{ padding: "10px 9px", textAlign: "left", color: "#475569", fontWeight: 800 }}>{col}</th>
          )}
        </tr></thead>
        <tbody>{normalizedHistoryWeek(week).map(day => (
          <tr key={day.dia_semana} style={{ borderTop: "1px solid #e2e8f0", background: day.laborable ? "#fff" : "#f8fafc" }}>
            <td style={{ padding: "10px 9px", fontWeight: 800 }}>{historyDayName(day.dia_semana)}</td>
            <td style={{ padding: "10px 9px" }}>{day.laborable ? `${displayHistoryDay(day, "hora_inicio")} – ${displayHistoryDay(day, "hora_fin")}` : "—"}</td>
            <td style={{ padding: "10px 9px" }}>{displayHistoryDay(day, "horas_jornada")}</td>
            <td style={{ padding: "10px 9px" }}>{displayHistoryDay(day, "minutos_comida")}</td>
            <td style={{ padding: "10px 9px", color: day.laborable ? "#166534" : "#64748b" }}>
              {day.laborable ? (day.minutos_comida > 0 ? (day.comida_cuenta_jornada ? "Comida incluida" : "Comida descontada") : "Sin comida") : "Descanso"}
            </td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );

  const HistoryWeekChange = ({ value }) => {
    const version = getHistoryWeeklyChange(value);
    const before = normalizedHistoryWeek(version.before);
    const after = normalizedHistoryWeek(version.after);
    const differences = before.length === 7 && after.length === 7
      ? after.map(day => ({ day, before: before.find(p => Number(p.dia_semana) === Number(day.dia_semana)) }))
          .map(pair => ({ ...pair, changes: changedHistoryDayFields(pair.before, pair.day) }))
          .filter(pair => pair.changes.length)
      : [];
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {version.fecha && <div style={{ fontSize: 12, color: "#1d4ed8", fontWeight: 800 }}>Se aplica desde el {formatDate(version.fecha)}</div>}
        {differences.length > 0 ? differences.map(({ day, before: oldDay, changes }) => (
          <div key={day.dia_semana} style={{ border: "1px solid #dbeafe", borderRadius: 12, overflow: "hidden" }}>
            <div style={{ padding: "10px 12px", background: "#eff6ff", color: "#1e40af", fontWeight: 800 }}>{historyDayName(day.dia_semana)}</div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 390, fontSize: 12 }}>
                <thead><tr style={{ background: "#f8fafc", color: "#64748b" }}>
                  {["Campo", "Antes", "Después"].map(c => <th key={c} style={{ textAlign: "left", padding: 9 }}>{c}</th>)}
                </tr></thead>
                <tbody>{changes.map(([key, label]) => (
                  <tr key={key} style={{ borderTop: "1px solid #e2e8f0" }}>
                    <td style={{ padding: 9, fontWeight: 700 }}>{label}</td>
                    <td style={{ padding: 9, color: "#64748b" }}>{displayHistoryDay(oldDay, key)}</td>
                    <td style={{ padding: 9, color: "#166534", fontWeight: 800 }}>{displayHistoryDay(day, key)}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </div>
        )) : (
          <div style={{ color: "#64748b", fontSize: 12 }}>
            {version.after ? "La versión se registró; no se detectaron diferencias con la versión semanal anterior disponible." : "La nueva versión quedó registrada. No hay suficiente detalle histórico disponible para comparar sus valores."}
          </div>
        )}
        {version.after && (
          <details style={{ border: "1px solid #e2e8f0", borderRadius: 10, padding: 12 }}>
            <summary style={{ cursor: "pointer", fontWeight: 800, color: "#334155", fontSize: 12 }}>Ver configuración completa de esta versión</summary>
            <div style={{ marginTop: 10 }}><HistoryWeekTable week={version.after} /></div>
          </details>
        )}
      </div>
    );
  };

  const getDays = (
    row
  ) => {
    return DAYS.filter(
      ([key]) => !!row[key]
    ).map(
      ([, label]) => label
    );
  };

  /*
  |--------------------------------------------------------------------------
  | Componentes visuales
  |--------------------------------------------------------------------------
  */

  const Card = ({
    children,
    style,
  }) => (
    <div
      style={{
        background: "#fff",
        border:
          "1px solid #e2e8f0",
        borderRadius: 18,
        padding: 16,
        boxShadow:
          "0 8px 24px rgba(15, 23, 42, 0.05)",
        ...style,
      }}
    >
      {children}
    </div>
  );

  const Btn = ({
    children,
    style,
    variant = "default",
    ...props
  }) => {
    const variants = {
      default: {
        border: "#cbd5e1",
        bg: "#fff",
        fg: "#0f172a",
      },

      primary: {
        border: "#bfdbfe",
        bg: "#eff6ff",
        fg: "#1d4ed8",
      },

      danger: {
        border: "#fecaca",
        bg: "#fef2f2",
        fg: "#b91c1c",
      },
    };

    const v =
      variants[variant] ||
      variants.default;

    return (
      <button
        {...props}
        style={{
          borderRadius: 12,
          border:
            `1px solid ${v.border}`,
          background: v.bg,
          color: v.fg,
          padding: "10px 14px",
          cursor:
            props.disabled
              ? "not-allowed"
              : "pointer",
          fontWeight: 800,
          opacity:
            props.disabled
              ? 0.7
              : 1,
          display:
            "inline-flex",
          alignItems:
            "center",
          justifyContent:
            "center",
          gap: 8,
          ...style,
        }}
      >
        {children}
      </button>
    );
  };

  const IconBtn = ({
    children,
    variant = "default",
    title,
    style,
    ...props
  }) => {
    const variants = {
      default: {
        border: "#e2e8f0",
        bg: "#fff",
        fg: "#0f172a",
      },

      primary: {
        border: "#bfdbfe",
        bg: "#eff6ff",
        fg: "#1d4ed8",
      },

      danger: {
        border: "#fecaca",
        bg: "#fef2f2",
        fg: "#b91c1c",
      },
    };

    const v =
      variants[variant] ||
      variants.default;

    return (
      <button
        {...props}
        title={title}
        aria-label={title}
        style={{
          width: 38,
          height: 38,
          borderRadius: 12,
          border:
            `1px solid ${v.border}`,
          background: v.bg,
          color: v.fg,
          display: "grid",
          placeItems: "center",
          cursor:
            props.disabled
              ? "not-allowed"
              : "pointer",
          opacity:
            props.disabled
              ? 0.7
              : 1,
          ...style,
        }}
      >
        {children}
      </button>
    );
  };

  const Badge = ({
    children,
    active = true,
    tone = null,
  }) => {
    let border =
      active
        ? "#86efac"
        : "#fecaca";

    let background =
      active
        ? "#ecfdf5"
        : "#fef2f2";

    let color =
      active
        ? "#166534"
        : "#b91c1c";

    if (tone === "default") {
      border = "#e2e8f0";
      background = "#f8fafc";
      color = "#0f172a";
    }

    if (tone === "retired") {
      border = "#fdba74";
      background = "#fff7ed";
      color = "#9a3412";
    }

    if (tone === "info") {
      border = "#93c5fd";
      background = "#eff6ff";
      color = "#1e40af";
    }

    return (
      <span
        style={{
          display:
            "inline-flex",
          alignItems:
            "center",
          justifyContent:
            "center",
          padding:
            "6px 10px",
          borderRadius: 999,
          border:
            `1px solid ${border}`,
          background,
          fontSize: 12,
          fontWeight: 800,
          color,
          textAlign: "center",
        }}
      >
        {children}
      </span>
    );
  };

  /*
  |--------------------------------------------------------------------------
  | Estilos
  |--------------------------------------------------------------------------
  */

  const toastStyle =
    (() => {
      if (!toast) {
        return {};
      }

      const map = {
        success: {
          bg: "#ecfdf5",
          border: "#86efac",
          fg: "#166534",
        },

        info: {
          bg: "#eff6ff",
          border: "#93c5fd",
          fg: "#1e40af",
        },

        danger: {
          bg: "#fef2f2",
          border: "#fecaca",
          fg: "#b91c1c",
        },
      };

      return (
        map[toast.type] ||
        map.info
      );
    })();

  const S = {
    page: {
      display: "flex",
      flexDirection:
        "column",
      gap: 14,
    },

    headerTop: {
      display: "flex",
      justifyContent:
        "space-between",
      gap: 12,
      flexWrap: "wrap",
      alignItems: "center",
    },

    titleBlock: {
      display: "flex",
      flexDirection:
        "column",
      gap: 4,
    },

    filterRow: {
      display: "grid",
      gridTemplateColumns:
        "minmax(220px, 1fr) auto auto",
      gap: 12,
      alignItems: "end",
      marginTop: 14,
    },

    label: {
      fontSize: 12,
      color: "#64748b",
      fontWeight: 800,
      marginBottom: 6,
    },

    input: {
      width: "100%",
      padding:
        "11px 12px",
      borderRadius: 12,
      border:
        "1px solid #dbeafe",
      background: "#f8fafc",
      outline: "none",
      minHeight: 44,
      boxSizing:
        "border-box",
    },

    select: {
      width: "100%",
      padding:
        "11px 12px",
      borderRadius: 12,
      border:
        "1px solid #dbeafe",
      background: "#f8fafc",
      outline: "none",
      minHeight: 44,
    },

    helper: {
      fontSize: 12,
      color: "#64748b",
      fontWeight: 700,
      marginTop: 5,
    },

    tableWrap: {
      width: "100%",
      overflowX: "auto",
      border:
        "1px solid #e2e8f0",
      borderRadius: 16,
    },

    table: {
      width: "100%",
      minWidth:
        canViewHistory &&
        canShowActionsColumn
          ? 1350
          : (
              canViewHistory ||
              canShowActionsColumn
                ? 1250
                : 1150
            ),
      borderCollapse:
        "separate",
      borderSpacing: 0,
      background: "#fff",
    },

    th: {
      textAlign:
        "center",
      fontSize: 12,
      color: "#475569",
      padding:
        "14px 10px",
      borderBottom:
        "1px solid #e2e8f0",
      background: "#f8fafc",
      fontWeight: 800,
      verticalAlign:
        "middle",
    },

    td: {
      padding:
        "14px 10px",
      borderBottom:
        "1px solid #f1f5f9",
      verticalAlign:
        "middle",
      fontSize: 13,
      color: "#0f172a",
      textAlign: "center",
    },

    pagination: {
      display: "flex",
      gap: 10,
      alignItems: "center",
      marginTop: 14,
      flexWrap: "wrap",
      justifyContent:
        "space-between",
    },

    modalOverlay: {
      position: "fixed",
      inset: 0,
      background:
        "rgba(2, 6, 23, 0.55)",
      display: "flex",
      alignItems: "center",
      justifyContent:
        "center",
      padding: 14,
      zIndex: 100,
    },

    modal: {
      width: "100%",
      maxWidth: 1000,
      maxHeight: "90vh",
      overflowY: "auto",
      background: "#fff",
      borderRadius: 18,
      border:
        "1px solid #e2e8f0",
      boxShadow:
        "0 25px 60px rgba(0,0,0,.18)",
    },

    modalHeader: {
      padding:
        "16px 18px",
      borderBottom:
        "1px solid #e2e8f0",
      display: "flex",
      alignItems: "center",
      justifyContent:
        "space-between",
      gap: 12,
      position: "sticky",
      top: 0,
      background: "#fff",
      zIndex: 2,
    },

    modalTitle: {
      margin: 0,
      fontSize: 18,
      fontWeight: 800,
      color: "#0f172a",
    },

    modalBody: {
      padding: 18,
      display: "flex",
      flexDirection:
        "column",
      gap: 18,
    },

    modalFooter: {
      padding: 18,
      borderTop:
        "1px solid #e2e8f0",
      display: "flex",
      gap: 10,
      justifyContent:
        "flex-end",
      flexWrap: "wrap",
      position: "sticky",
      bottom: 0,
      background: "#fff",
    },

    formGrid: {
      display: "grid",
      gridTemplateColumns:
        "1fr 1fr",
      gap: 14,
    },

    fieldWrap: {
      display: "flex",
      flexDirection:
        "column",
    },

    inputFull: {
      width: "100%",
      padding:
        "12px 13px",
      borderRadius: 12,
      border:
        "1px solid #dbeafe",
      background: "#fff",
      outline: "none",
      minHeight: 46,
      boxSizing:
        "border-box",
    },

    errorText: {
      color: "#b91c1c",
      fontSize: 12,
      fontWeight: 700,
      marginTop: 6,
    },

    xBtn: {
      border:
        "1px solid #e2e8f0",
      background: "#fff",
      borderRadius: 10,
      width: 38,
      height: 38,
      display: "grid",
      placeItems: "center",
      cursor: "pointer",
      fontWeight: 900,
    },

    sectionTitle: {
      fontSize: 13,
      fontWeight: 900,
      color: "#334155",
      borderBottom:
        "1px solid #e2e8f0",
      paddingBottom: 7,
    },

    daysGrid: {
      display: "grid",
      gridTemplateColumns:
        "repeat(7, minmax(90px, 1fr))",
      gap: 8,
    },

    dayButton: {
      minHeight: 42,
      borderRadius: 11,
      cursor: "pointer",
      fontWeight: 800,
      padding: "8px 6px",
    },

    toggleWrap: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      minHeight: 46,
      padding: "10px 0",
    },

    toggleButton: {
      position: "relative",
      width: 58,
      height: 32,
      border: "none",
      borderRadius: 999,
      cursor: "pointer",
      padding: 0,
      flexShrink: 0,
    },

    toggleThumb: {
      position: "absolute",
      top: 4,
      width: 24,
      height: 24,
      borderRadius: "50%",
      background: "#fff",
      boxShadow:
        "0 1px 3px rgba(0,0,0,.22)",
    },

    responsiveStyleTag: `
      @media (max-width: 860px) {
        .turnos-filter-row {
          grid-template-columns: 1fr !important;
        }

        .turnos-form-grid {
          grid-template-columns: 1fr !important;
        }

        .turnos-days-grid {
          grid-template-columns: repeat(2, 1fr) !important;
        }

        .turnos-modal-full {
          max-width: 100% !important;
        }
      }

      @media (max-width: 560px) {
        .turnos-header-mobile {
          align-items: stretch !important;
        }

        .turnos-header-mobile button {
          width: 100%;
        }

        .turnos-pagination-mobile {
          justify-content: center !important;
        }

        .turnos-days-grid {
          grid-template-columns: 1fr 1fr !important;
        }
      }
    `,
  };

  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  return (
    <div style={S.page}>
      <style>
        {S.responsiveStyleTag}
      </style>

      <Card>
        <div
          style={S.headerTop}
          className="turnos-header-mobile"
        >
          <div
            style={S.titleBlock}
          >
            <h2
              style={{
                margin: 0,
                fontSize: 24,
                color: "#0f172a",
              }}
            >
              Turnos
            </h2>

            <div
              style={{
                fontSize: 13,
                color: "#64748b",
              }}
            >
              Administra turnos,
              jornadas y días
              laborables.
            </div>

            <div
              style={{
                fontSize: 12,
                color: "#64748b",
              }}
            >
              Turnos registrados:{" "}
              <b>{rows.length}</b>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {canReassign && <Btn type="button" onClick={openMass} disabled={loading}
            style={{ borderColor: "#86efac", background: "#ecfdf5", color: "#166534" }}>
            <i className="fa-solid fa-users" /> Reasignar turnos
          </Btn>}
          {canCreate ? (
            <Btn
              variant="primary"
              onClick={
                openCreate
              }
            >
              <i className="fa-solid fa-plus" />
              Nuevo turno
            </Btn>
          ) : null}
          </div>
        </div>

        <div
          style={S.filterRow}
          className="turnos-filter-row"
        >
          <div>
            <div
              style={S.label}
            >
              Buscar turno
            </div>

            <input
              ref={searchRef}
              value={qDraft}
              onFocus={
                rememberFocus
              }
              onChange={(e) => {
                rememberFocus();

                setQDraft(
                  e.target.value
                );
              }}
              placeholder="Buscar por nombre o descripción"
              style={S.input}
            />
          </div>

          <div>
            <div
              style={S.label}
            >
              Por página
            </div>

            <select
              value={perPage}
              onChange={(e) => {
                setPage(1);

                setPerPage(
                  Number(
                    e.target.value
                  )
                );
              }}
              style={S.select}
            >
              <option value={5}>
                5 registros
              </option>

              <option value={10}>
                10 registros
              </option>

              <option value={20}>
                20 registros
              </option>

              <option value={25}>
                25 registros
              </option>

              <option value={50}>
                50 registros
              </option>

              <option value={100}>
                100 registros
              </option>
            </select>
          </div>

          <div>
            <div
              style={S.label}
            >
              Página actual
            </div>

            <div
              style={{
                ...S.input,
                display: "flex",
                alignItems:
                  "center",
                justifyContent:
                  "center",
                background: "#fff",
                color: "#334155",
                fontWeight: 700,
              }}
            >
              {currentPage} de{" "}
              {lastPage}
            </div>
          </div>
        </div>

        {toast ? (
          <div
            style={{
              marginTop: 14,
              padding:
                "10px 12px",
              borderRadius: 12,
              border:
                `1px solid ${toastStyle.border}`,
              background:
                toastStyle.bg,
              color:
                toastStyle.fg,
              fontWeight: 800,
            }}
          >
            {toast.text}
          </div>
        ) : null}

        {err && !openForm ? (
          <div
            style={{
              marginTop: 12,
              color: "#b91c1c",
              fontWeight: 800,
            }}
          >
            {err}
          </div>
        ) : null}
      </Card>

      <Card>
        {loading ? (
          <div
            style={{
              color: "#475569",
              fontWeight: 700,
            }}
          >
            Cargando turnos...
          </div>
        ) : (
          <>
            <div
              style={S.tableWrap}
            >
              <table
                style={S.table}
              >
                <thead>
                  <tr>
                    <th
                      style={S.th}
                    >
                      Turno
                    </th>

                    <th
                      style={S.th}
                    >
                      Horario base
                    </th>

                    <th
                      style={S.th}
                    >
                      Jornada base
                    </th>

                    <th
                      style={S.th}
                    >
                      Comida base
                    </th>

                    <th
                      style={S.th}
                    >
                      Días base
                    </th>

                    <th
                      style={S.th}
                    >
                      Vigencia
                    </th>

                    <th
                      style={S.th}
                    >
                      Estado
                    </th>
                    
                    {canViewHistory ? (
                      <th
                        style={{
                          ...S.th,
                          width: 120,
                        }}
                      >
                        Historial
                      </th>
                    ) : null}
                    
                    {canShowActionsColumn ? (
                      <th
                        style={{
                          ...S.th,
                          width: 175,
                        }}
                      >
                        Acciones
                      </th>
                    ) : null}
                  </tr>
                </thead>

                <tbody>
                  {visibleRows.length ? (
                    visibleRows.map(
                      (row) => {
                        const days =
                          getDays(
                            row
                          );

                        return (
                          <tr
                            key={
                              row.id
                            }
                          >
                            <td
                              style={
                                S.td
                              }
                            >
                              <div
                                style={{
                                  fontWeight: 900,
                                }}
                              >
                                {
                                  row.nombre
                                }
                              </div>

                              {row.descripcion ? (
                                <div
                                  style={{
                                    marginTop: 3,
                                    fontSize: 11,
                                    color: "#64748b",
                                  }}
                                >
                                  {
                                    row.descripcion
                                  }
                                </div>
                              ) : null}
                            </td>

                            <td
                              style={
                                S.td
                              }
                            >
                              <b>
                                {formatTime(
                                  row.hora_inicio
                                )}
                              </b>

                              {" - "}

                              <b>
                                {formatTime(
                                  row.hora_fin
                                )}
                              </b>
                            </td>

                            <td
                              style={
                                S.td
                              }
                            >
                              <Badge tone="info">
                                {
                                  Number(
                                    row.horas_jornada
                                  ).toFixed(
                                    2
                                  )
                                }{" "}
                                h
                              </Badge>
                            </td>

                            <td
                              style={
                                S.td
                              }
                            >
                              <div>
                                {
                                  row.minutos_comida
                                }{" "}
                                min
                              </div>

                              <div
                                style={{
                                  marginTop: 4,
                                  fontSize: 11,
                                  color: "#64748b",
                                }}
                              >
                                {row.comida_cuenta_jornada
                                  ? "Cuenta en jornada"
                                  : "Se descuenta"}
                              </div>
                            </td>

                            <td
                              style={
                                S.td
                              }
                            >
                              <div
                                style={{
                                  display:
                                    "flex",
                                  gap: 4,
                                  flexWrap:
                                    "wrap",
                                  justifyContent:
                                    "center",
                                }}
                              >
                                {days.map(
                                  (
                                    day
                                  ) => (
                                    <Badge
                                      key={
                                        day
                                      }
                                      tone="default"
                                    >
                                      {
                                        day
                                      }
                                    </Badge>
                                  )
                                )}
                              </div>
                            </td>

                            <td
                              style={
                                S.td
                              }
                            >
                              <div>
                                {formatDate(
                                  row.vigente_desde
                                )}
                              </div>

                              <div
                                style={{
                                  marginTop: 3,
                                  fontSize: 11,
                                  color: "#64748b",
                                }}
                              >
                                hasta{" "}
                                {formatDate(
                                  row.vigente_hasta
                                )}
                              </div>
                            </td>

                            <td
                              style={
                                S.td
                              }
                            >
                              <Badge active={!!row.activo} tone={isRetired(row) ? "retired" : null}>
                                {isRetired(row) ? "Retirado" : row.activo ? "Activo" : "Inactivo"}
                              </Badge>
                            </td>

                            {canViewHistory ? (
                              <td
                                style={
                                  S.td
                                }
                              >
                                <Btn
                                  type="button"
                                  onClick={() =>
                                    openHistory(
                                      row
                                    )
                                  }
                                  title="Ver historial"
                                  style={{
                                    padding:
                                      "6px 10px",
                                    fontSize: 12,
                                    borderRadius: 9,
                                    gap: 5,
                                  }}
                                >
                                  <i className="fa-solid fa-clock-rotate-left" />
                                  Historial
                                </Btn>
                              </td>
                            ) : null}

                            {canShowActionsColumn ? (
                              <td
                                style={
                                  S.td
                                }
                              >
                                <div
                                  style={{
                                    display:
                                      "inline-flex",
                                    gap: 8,
                                    justifyContent:
                                      "center",
                                  }}
                                >
                                  {canEdit && !isRetired(row) ? (
                                    <IconBtn
                                      onClick={() =>
                                        openEdit(
                                          row
                                        )
                                      }
                                      title="Editar"
                                      variant="primary"
                                    >
                                      <i className="fa-solid fa-pen" />
                                    </IconBtn>
                                  ) : null}

                                  {canEdit && !isRetired(row) ? (
                                    <IconBtn
                                      type="button"
                                      title="Retirar turno"
                                      onClick={() => openRetire(row)}
                                      style={{ borderColor: "#fdba74", background: "#fff7ed", color: "#c2410c" }}
                                    >
                                      <i className="fa-solid fa-box-archive" />
                                    </IconBtn>
                                  ) : null}
                                  {isRetired(row) ? (
                                    <span title="Configuración histórica protegida" style={{ color: "#64748b", fontSize: 12 }}>
                                      <i className="fa-solid fa-lock" /> Protegido
                                    </span>
                                  ) : null}
                                  {canDelete && !isRetired(row) ? (
                                    <IconBtn
                                      disabled={
                                        deletingId ===
                                        row.id
                                      }
                                      onClick={() =>
                                        remove(
                                          row
                                        )
                                      }
                                      variant="danger"
                                      title="Eliminar"
                                    >
                                      <i className="fa-solid fa-trash" />
                                    </IconBtn>
                                  ) : null}
                                </div>
                              </td>
                            ) : null}
                          </tr>
                        );
                      }
                    )
                  ) : (
                    <tr>
                      <td
                        style={
                          S.td
                        }
                        colSpan={
                          7 +
                            (canViewHistory
                              ? 1
                              : 0) +
                            (canShowActionsColumn
                              ? 1
                              : 0)
                        }
                      >
                        Sin turnos
                        registrados.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div
              style={S.pagination}
              className="turnos-pagination-mobile"
            >
              <Btn
                disabled={
                  !canPrev
                }
                onClick={() =>
                  setPage(
                    (p) =>
                      Math.max(
                        1,
                        p - 1
                      )
                  )
                }
              >
                Anterior
              </Btn>

              <div
                style={{
                  fontSize: 13,
                  color: "#475569",
                  fontWeight: 700,
                }}
              >
                Mostrando página{" "}
                <b>
                  {currentPage}
                </b>{" "}
                de{" "}
                <b>
                  {lastPage}
                </b>
              </div>

              <Btn
                disabled={
                  !canNext
                }
                onClick={() =>
                  setPage(
                    (p) =>
                      Math.min(
                        lastPage,
                        p + 1
                      )
                  )
                }
              >
                Siguiente
              </Btn>
            </div>
          </>
        )}
      </Card>

      {openForm ? (
        <div
          style={
            S.modalOverlay
          }
          onClick={
            closeModal
          }
        >
          <div
            style={S.modal}
            className="turnos-modal-full"
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            <div
              style={
                S.modalHeader
              }
            >
              <h3
                style={
                  S.modalTitle
                }
              >
                {formMode ===
                "create"
                  ? "Crear turno"
                  : "Editar turno"}
              </h3>

              <button
                type="button"
                style={S.xBtn}
                onClick={
                  closeModal
                }
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={
                submit
              }
            >
              <div
                style={
                  S.modalBody
                }
              >
                <div
                  style={
                    S.sectionTitle
                  }
                >
                  Datos generales
                </div>

                <div
                  style={
                    S.formGrid
                  }
                  className="turnos-form-grid"
                >
                  <div
                    style={{
                      ...S.fieldWrap,
                      gridColumn:
                        "1 / -1",
                    }}
                  >
                    <div
                      style={
                        S.label
                      }
                    >
                      Nombre del
                      turno
                    </div>

                    <input
                      value={
                        form.nombre
                      }
                      onChange={(
                        e
                      ) =>
                        setField(
                          "nombre",
                          e.target
                            .value
                        )
                      }
                      style={{
                        ...S.inputFull,
                        borderColor:
                          fieldErrors.nombre
                            ? "#fecaca"
                            : "#dbeafe",
                      }}
                      placeholder="Ej. Diurno"
                    />

                    {fieldErrors.nombre ? (
                      <div
                        style={
                          S.errorText
                        }
                      >
                        {
                          fieldErrors.nombre
                        }
                      </div>
                    ) : null}
                  </div>

                  <div
                    style={{
                      ...S.fieldWrap,
                      gridColumn:
                        "1 / -1",
                    }}
                  >
                    <div
                      style={
                        S.label
                      }
                    >
                      Descripción
                    </div>

                    <input
                      value={
                        form.descripcion
                      }
                      onChange={(
                        e
                      ) =>
                        setField(
                          "descripcion",
                          e.target
                            .value
                        )
                      }
                      style={
                        S.inputFull
                      }
                      placeholder="Ej. Turno operativo diurno"
                    />

                    <div
                      style={
                        S.helper
                      }
                    >
                      Opcional
                    </div>
                  </div>
                </div>

                <div style={S.sectionTitle}>Jornadas por día</div>
                <p style={{ fontSize: 12, color: "#64748b", margin: 0 }}>
                  {formMode === "create"
                    ? "Configura cada jornada. Su primera vigencia será la misma fecha Vigente desde del turno."
                    : "Modifica los días que necesites. Los cambios de jornadas se aplicarán desde la fecha indicada y no reemplazarán las versiones anteriores."}
                </p>
                {weeklyLoading ? <p>Cargando horarios…</p> : (
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", minWidth: 790, tableLayout: "fixed", borderCollapse: "collapse" }}>
                      <colgroup>{[100, 86, 145, 145, 94, 105, 115].map((width, index) => <col key={index} style={{ width }} />)}</colgroup>
                      <thead><tr>
                        {["Día", "Laborable", "Inicio", "Final", "Jornada (h)", "Comida (min)", "Comida cuenta"].map((h) =>
                          <th key={h} style={{ padding: "9px 4px", fontSize: 12, textAlign: "center", borderBottom: "1px solid #cbd5e1" }}>{h}</th>
                        )}
                      </tr></thead>
                      <tbody>{weeklyRows.map((dia, i) => (
                        <tr key={dia.dia_semana} style={{ opacity: dia.laborable ? 1 : 0.7 }}>
                          <td style={{ padding: "8px 4px", fontWeight: 800, textAlign: "left" }}>{DAYS[i]?.[1]}</td>
                          <td style={{ padding: "6px 4px", textAlign: "center", verticalAlign: "middle" }}><input type="checkbox" checked={dia.laborable} onChange={(e) => cambiarHorarioDia(i, "laborable", e.target.checked)} /></td>
                          <td style={{ padding: "6px 4px", textAlign: "center", verticalAlign: "middle" }}><input type="time" value={dia.laborable ? dia.hora_inicio : ""} disabled={!dia.laborable} onChange={(e) => cambiarHorarioDia(i, "hora_inicio", e.target.value)} style={{ width: "100%", maxWidth: 140, minWidth: 0, boxSizing: "border-box", textAlign: "center", fontVariantNumeric: "tabular-nums" }} /></td>
                          <td style={{ padding: "6px 4px", textAlign: "center", verticalAlign: "middle" }}><input type="time" value={dia.laborable ? dia.hora_fin : ""} disabled={!dia.laborable} onChange={(e) => cambiarHorarioDia(i, "hora_fin", e.target.value)} style={{ width: "100%", maxWidth: 140, minWidth: 0, boxSizing: "border-box", textAlign: "center", fontVariantNumeric: "tabular-nums" }} /></td>
                          <td style={{ padding: "6px 4px", textAlign: "center", verticalAlign: "middle" }}><input type="number" min="0.25" max="24" step="0.25" value={dia.laborable ? dia.horas_jornada : ""} disabled={!dia.laborable} onChange={(e) => cambiarHorarioDia(i, "horas_jornada", e.target.value)} style={{ width: 68, textAlign: "center", boxSizing: "border-box" }} /></td>
                          <td style={{ padding: "6px 4px", textAlign: "center", verticalAlign: "middle" }}><input type="number" min="0" max="600" step="1" value={dia.laborable ? dia.minutos_comida : ""} disabled={!dia.laborable} onChange={(e) => cambiarHorarioDia(i, "minutos_comida", e.target.value)} style={{ width: 70, textAlign: "center", boxSizing: "border-box" }} /></td>
                          <td style={{ padding: "6px 4px", textAlign: "center", verticalAlign: "middle" }}><input type="checkbox" checked={dia.laborable && Number(dia.minutos_comida) > 0 && dia.comida_cuenta_jornada} disabled={!dia.laborable || Number(dia.minutos_comida) === 0} onChange={(e) => cambiarHorarioDia(i, "comida_cuenta_jornada", e.target.checked)} /></td>
                        </tr>
                      ))}</tbody>
                    </table>
                  </div>
                )}
                {formMode === "edit" && weeklyChanged ? (
                  <div style={S.fieldWrap}>
                    <div style={S.label}>Aplicar nueva jornada desde</div>
                    <input type="date" min={todayLocalDate()} value={weeklyDate} onChange={(e) => setWeeklyDate(e.target.value)} style={{ ...S.inputFull, maxWidth: 230 }} />
                    <div style={S.helper}>Desde hoy o una fecha futura. No se modifican versiones históricas.</div>
                    {weeklyLastDate ? <div style={S.helper}>Última versión programada: {formatDate(weeklyLastDate)}. La nueva fecha debe ser posterior.</div> : null}
                  </div>
                ) : null}
                {weeklyError ? <div style={S.errorText}>{weeklyError}</div> : null}

                <div
                  style={
                    S.sectionTitle
                  }
                >
                  Vigencia
                </div>

                <div
                  style={
                    S.formGrid
                  }
                  className="turnos-form-grid"
                >
                  <div
                    style={
                      S.fieldWrap
                    }
                  >
                    <div
                      style={
                        S.label
                      }
                    >
                      Vigente desde
                    </div>

                    <input
                      type="date"
                      readOnly={formMode === "edit"}
                      title={formMode === "edit" ? "La fecha inicial no se puede cambiar al editar un turno existente." : undefined}
                      value={
                        form.vigente_desde
                      }
                      onChange={(
                        e
                      ) =>
                        setField(
                          "vigente_desde",
                          e.target
                            .value
                        )
                      }
                      style={
                        S.inputFull
                      }
                    />

                    {fieldErrors.vigente_desde ? (
                      <div
                        style={
                          S.errorText
                        }
                      >
                        {
                          fieldErrors.vigente_desde
                        }
                      </div>
                    ) : null}
                  </div>

                  <div
                    style={
                      S.fieldWrap
                    }
                  >
                    <div
                      style={
                        S.label
                      }
                    >
                      Vigente hasta
                    </div>

                    <input
                      type="date"
                      value={
                        form.vigente_hasta
                      }
                      onChange={(
                        e
                      ) =>
                        setField(
                          "vigente_hasta",
                          e.target
                            .value
                        )
                      }
                      style={
                        S.inputFull
                      }
                    />

                    <div
                      style={
                        S.helper
                      }
                    >
                      Déjalo vacío
                      si no tiene una
                      fecha final.
                    </div>

                    {fieldErrors.vigente_hasta ? (
                      <div
                        style={
                          S.errorText
                        }
                      >
                        {
                          fieldErrors.vigente_hasta
                        }
                      </div>
                    ) : null}
                  </div>

                  <div
                    style={{
                      ...S.fieldWrap,
                      gridColumn:
                        "1 / -1",
                    }}
                  >
                    <div
                      style={
                        S.label
                      }
                    >
                      Estado
                    </div>

                    <div
                      style={
                        S.toggleWrap
                      }
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setField(
                            "activo",
                            !form.activo
                          )
                        }
                        aria-pressed={
                          form.activo
                        }
                        style={{
                          ...S.toggleButton,
                          background:
                            form.activo
                              ? "#22c55e"
                              : "#cbd5e1",
                        }}
                      >
                        <span
                          style={{
                            ...S.toggleThumb,
                            left:
                              form.activo
                                ? 30
                                : 4,
                          }}
                        />
                      </button>

                      <span
                        style={{
                          fontSize: 14,
                          fontWeight: 800,
                          color:
                            form.activo
                              ? "#166534"
                              : "#64748b",
                        }}
                      >
                        {form.activo
                          ? "Activo"
                          : "Inactivo"}
                      </span>
                    </div>
                  </div>
                </div>

              </div>

              <div
                style={{
                  ...S.modalFooter,
                  zIndex: 3,
                }}
              >
                {err ? (
                  <div
                    role="alert"
                    style={{
                      flexBasis: "100%",
                      padding: "10px 12px",
                      border: "1px solid #fecaca",
                      background: "#fef2f2",
                      borderRadius: 10,
                      color: "#b91c1c",
                      fontWeight: 700,
                      fontSize: 13,
                      lineHeight: 1.5,
                    }}
                  >
                    {err}
                  </div>
                ) : null}
                <Btn
                  type="button"
                  onClick={
                    closeModal
                  }
                >
                  Cancelar
                </Btn>

                <Btn
                  type="submit"
                  disabled={
                    saving
                  }
                  variant="primary"
                >
                  {saving
                    ? "Guardando..."
                    : "Guardar"}
                </Btn>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {massOpen && (
        <div style={S.modalOverlay}>
          <div role="dialog" aria-modal="true" aria-labelledby="mass-title" className="turnos-modal-full" style={{ ...S.modal, maxWidth: 1200 }}>
            <div style={S.modalHeader}>
              <h3 id="mass-title" style={S.modalTitle}><i className="fa-solid fa-users" style={{ color: "#166534", marginRight: 10 }} />Reasignación masiva de turnos</h3>
              <button type="button" style={S.xBtn} onClick={closeMass} disabled={massBusy} aria-label="Cerrar">✕</button>
            </div>
            <div style={S.modalBody}>
              <div style={{ color: "#475569", fontSize: 13 }}>Selecciona un turno de origen, un destino y la fecha de aplicación. Solo se modificarán las asignaciones que marques.</div>
              <div className="turnos-form-grid" style={S.formGrid}>
                <label style={S.fieldWrap}><span style={S.label}>Turno de origen</span>
                  <select style={S.inputFull} value={massForm.origen} disabled={massBusy || massConfirm} onChange={e => changeMass("origen", e.target.value)}>
                    <option value="">Seleccionar turno</option>{rows.filter(r => !isRetired(r)).map(r => <option key={r.id} value={r.id}>{massLabel(r)}</option>)}
                  </select></label>
                <label style={S.fieldWrap}><span style={S.label}>Aplicar cambio desde (CDMX)</span>
                  <input type="date" min={todayLocalDate()} style={S.inputFull} value={massForm.desde} disabled={massBusy || massConfirm} onChange={e => changeMass("desde", e.target.value)} />
                </label>
                <label style={{ ...S.fieldWrap, gridColumn: "1 / -1" }}><span style={S.label}>Turno de destino</span>
                  <select style={S.inputFull} value={massForm.destino} disabled={massBusy || massConfirm} onChange={e => changeMass("destino", e.target.value)}>
                    <option value="">Seleccionar turno vigente en la fecha indicada</option>{massDestinations.map(r => <option key={r.id} value={r.id}>{massLabel(r)}</option>)}
                  </select></label>
              </div>
              <div><Btn type="button" variant="primary" disabled={massBusy || massConfirm || !massForm.origen || !massForm.destino || !massForm.desde} onClick={previewMass}><i className="fa-solid fa-magnifying-glass" />{massBusy && !massConfirm ? "Consultando..." : "Consultar colaboradores"}</Btn></div>
              {massResult && <div role="status" style={{ padding: 14, border: "1px solid #86efac", borderRadius: 12, background: "#ecfdf5", color: "#166534" }}><strong>{massResult.message}</strong><div>Asignaciones realizadas: {massResult.total}</div>Consulta nuevamente para realizar otro cambio.</div>}
              {massPreview && !massConfirm && <>
                <div style={S.sectionTitle}>Seleccionar colaboradores</div>
                <div className="turnos-form-grid" style={S.formGrid}>
                  <label style={S.fieldWrap}><span style={S.label}>Empresa laboral</span><select style={S.inputFull} value={massFilters.empresa} onChange={e => setMassFilters(p => ({ ...p, empresa: e.target.value }))}><option value="">Todas</option>{massOptions("empresa_id", "empresa").map(([id,n]) => <option key={id} value={id}>{n}</option>)}</select></label>
                  <label style={S.fieldWrap}><span style={S.label}>Unidad laboral</span><select style={S.inputFull} value={massFilters.unidad} onChange={e => setMassFilters(p => ({ ...p, unidad: e.target.value }))}><option value="">Todas</option>{massOptions("unidad_servicio_id", "unidad_servicio").map(([id,n]) => <option key={id} value={id}>{n}</option>)}</select></label>
                  <label style={S.fieldWrap}><span style={S.label}>Tipo de trabajo</span><select style={S.inputFull} value={massFilters.tipo} onChange={e => setMassFilters(p => ({ ...p, tipo: e.target.value }))}><option value="">Todos</option><option value="fijo">Fijo</option><option value="mixto_salidas">Mixto / Salidas</option></select></label>
                  <label style={S.fieldWrap}><span style={S.label}>Estado del usuario</span><select style={S.inputFull} value={massFilters.activo} onChange={e => setMassFilters(p => ({ ...p, activo: e.target.value }))}><option value="">Todos</option><option value="1">Activo</option><option value="0">Inactivo</option></select></label>
                  <label style={{ ...S.fieldWrap, gridColumn: "1 / -1" }}><span style={S.label}>Buscar por nombre o usuario</span><input style={S.inputFull} value={massFilters.buscar} onChange={e => setMassFilters(p => ({ ...p, buscar: e.target.value }))} /></label>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                  <Btn type="button" disabled={!massEligible.length} onClick={() => setMassSelected(p => [...new Set([...p, ...massEligible.map(r => r.asignacion_id)])])}>Seleccionar filtrados ({massEligible.length})</Btn>
                  <Btn type="button" disabled={!massSelected.length} onClick={() => setMassSelected([])}>Deseleccionar todos</Btn>
                  <Btn type="button" onClick={massResetFilters}>Limpiar filtros</Btn>
                </div>
                <div style={{ fontSize: 13, color: "#334155" }}>Encontrados: <b>{massRows.length}</b> · Filtrados: <b>{massVisible.length}</b> · Con conflictos: <b>{massRows.length - massRows.filter(r => r.seleccionable === true).length}</b> · Seleccionados: <b>{massChosen.length}</b> (fuera del filtro: {massChosen.filter(r => !massVisible.includes(r)).length})</div>
                <div style={S.helper}>Los seleccionados se conservan al cambiar filtros. Revisa la lista completa antes de aplicar.</div>
                <div style={{ ...S.tableWrap, maxHeight: 420, overflowY: "auto" }}>
                  <table style={{ ...S.table, minWidth: 900 }}><thead><tr>{["Seleccionar", "Colaborador", "Empresa", "Unidad", "Tipo / Kiosco", "Vigencia", "Estado / validación"].map(h => <th key={h} style={{ ...S.th, position: "sticky", top: 0, zIndex: 1 }}>{h}</th>)}</tr></thead>
                  <tbody>{massVisible.map(r => <tr key={r.asignacion_id} style={{ background: r.seleccionable ? "#fff" : "#fff7ed" }}>
                    <td style={S.td}><input type="checkbox" aria-label={`Seleccionar ${r.nombre}`} checked={massSelected.includes(r.asignacion_id)} disabled={r.seleccionable !== true} onChange={e => { const checked = e.target.checked; setMassSelected(p => checked ? [...new Set([...p, r.asignacion_id])] : p.filter(id => id !== r.asignacion_id)); }} /></td>
                    <td style={S.td}><b>{r.nombre}</b><div style={S.helper}>{r.usuario}</div></td><td style={S.td}>{r.empresa || "—"}</td><td style={S.td}>{r.unidad_servicio || "—"}</td>
                    <td style={S.td}>{r.tipo_trabajo === "fijo" ? "Fijo" : r.tipo_trabajo === "mixto_salidas" ? "Mixto / Salidas" : r.tipo_trabajo}<div style={S.helper}>Kiosco: {r.kiosco_habilitado ? "Sí" : "No"}</div></td>
                    <td style={S.td}>{formatDate(r.fecha_inicio)}<div style={S.helper}>Hasta: {r.fecha_fin ? formatDate(r.fecha_fin) : "Sin fecha final"}</div></td>
                    <td style={S.td}><div>{r.activo ? "Activo" : "Inactivo"}</div>{r.seleccionable ? <span style={{ color: "#166534" }}>Disponible</span> : (r.conflictos || []).map((c,i) => <div key={i} style={{ color: "#9a3412", fontSize: 12 }}>{c}</div>)}</td>
                  </tr>)}{!massVisible.length && <tr><td colSpan={7} style={S.td}>No hay colaboradores con estos filtros.</td></tr>}</tbody></table>
                </div>
              </>}
              {massConfirm && massPreview && <div style={{ border: "1px solid #fdba74", background: "#fff7ed", borderRadius: 12, padding: 16 }}>
                <h4 style={{ margin: "0 0 10px", color: "#9a3412" }}>Confirmar reasignación de {massChosen.length} colaboradores</h4>
                <div>Origen: <b>{massPreview.origen?.nombre} (ID: {massForm.origen})</b></div>
                <div>Destino: <b>{massPreview.destino?.nombre} (ID: {massForm.destino})</b></div>
                <div>Cierre anterior: <b>{formatDate(massPreview.fecha_corte)}</b> · Inicio nuevo: <b>{formatDate(massForm.desde)}</b></div>
                <p style={{ fontSize: 13 }}>Se conserva la empresa, unidad, tipo de trabajo, kiosco y fecha final original. Los demás colaboradores no se modificarán.</p>
                <div style={{ maxHeight: 220, overflowY: "auto", background: "#fff", padding: 10, borderRadius: 8 }}>{massChosen.map(r => <div key={r.asignacion_id} style={{ padding: 5, borderBottom: "1px solid #f1f5f9", fontSize: 13 }}>{r.nombre} · {r.usuario} · {r.empresa}</div>)}</div>
              </div>}
              {massError && <div role="alert" style={{ ...S.errorText, padding: 12, border: "1px solid #fecaca", borderRadius: 10, background: "#fef2f2" }}>{massError}</div>}
            </div>
            <div style={S.modalFooter}>
              <Btn type="button" onClick={closeMass} disabled={massBusy}>Cerrar</Btn>
              {massConfirm ? <><Btn type="button" disabled={massBusy} onClick={() => setMassConfirm(false)}>Volver a selección</Btn><Btn type="button" disabled={massBusy || !massChosen.length} onClick={applyMass} style={{ borderColor: "#86efac", background: "#ecfdf5", color: "#166534" }}>{massBusy ? "Aplicando..." : "Confirmar y reasignar"}</Btn></> : <Btn type="button" variant="primary" disabled={massBusy || !massChosen.length || massChosen.length > 2000} onClick={() => setMassConfirm(true)}>Revisar selección ({massChosen.length})</Btn>}
            </div>
          </div>
        </div>
      )}

      {retireTurno ? (
        <div style={S.modalOverlay} onClick={closeRetire}>
          <div role="dialog" aria-modal="true" aria-labelledby="retire-turno-title"
            style={{ ...S.modal, maxWidth: 540 }} onClick={(e) => e.stopPropagation()}>
            <div style={S.modalHeader}>
              <h3 id="retire-turno-title" style={S.modalTitle}>
                <i className="fa-solid fa-box-archive" style={{ color: "#c2410c", marginRight: 10 }} />
                Retirar turno
              </h3>
              <button type="button" style={S.xBtn} disabled={retireSaving} onClick={closeRetire} aria-label="Cerrar">✕</button>
            </div>
            <form onSubmit={submitRetire}>
              <div style={S.modalBody}>
                <div>
                  <div style={S.label}>Turno actual</div>
                  <strong>{retireTurno.nombre} (ID: {retireTurno.id})</strong>
                  <div style={S.helper}>Vigencia: {formatDate(retireTurno.vigente_desde)} hasta {formatDate(retireTurno.vigente_hasta)}</div>
                </div>
                <div style={S.fieldWrap}>
                  <label htmlFor="retire-turno-name" style={S.label}>Nuevo nombre del turno retirado</label>
                  <input id="retire-turno-name" style={S.inputFull} value={retireName} maxLength={100} required disabled={retireSaving}
                    onChange={(e) => { setRetireName(e.target.value); setRetireError(""); }} />
                </div>
                <div style={S.fieldWrap}>
                  <label htmlFor="retire-turno-date" style={S.label}>Último día de vigencia</label>
                  <input id="retire-turno-date" type="date" style={S.inputFull} value={retireDate} required
                    min={normalizeDateForInput(retireTurno.vigente_desde) || undefined} max={maxRetireDate(retireTurno)} disabled={retireSaving}
                    onChange={(e) => { setRetireDate(e.target.value); setRetireError(""); }} />
                  <div style={S.helper}>La fecha debe haber transcurrido y estar dentro de la vigencia original.</div>
                </div>
                <div style={{ padding: 13, border: "1px solid #fdba74", background: "#fff7ed", borderRadius: 12, color: "#9a3412", fontSize: 13, lineHeight: 1.5 }}>
                  <strong>Retiro definitivo</strong>
                  <div>El turno quedará inactivo y protegido contra modificaciones. Los registros históricos conservarán su nombre y configuración originales. Primero deben finalizarse o reasignarse las asignaciones posteriores al cierre.</div>
                </div>
                {normalizeDateForInput(retireTurno.vigente_desde) > maxRetireDate(retireTurno) && (
                  <div role="alert" style={S.errorText}>Este turno aún no tiene un día de vigencia transcurrido que permita retirarlo.</div>
                )}
                {retireError && <div role="alert" style={{ ...S.errorText, padding: 12, border: "1px solid #fecaca", borderRadius: 10, background: "#fef2f2" }}>{retireError}</div>}
              </div>
              <div style={S.modalFooter}>
                <Btn type="button" onClick={closeRetire} disabled={retireSaving}>Cancelar</Btn>
                <Btn type="submit" disabled={retireSaving || !retireDate || normalizeDateForInput(retireTurno.vigente_desde) > maxRetireDate(retireTurno)}
                  style={{ borderColor: "#fdba74", background: "#fff7ed", color: "#9a3412" }}>
                  {retireSaving ? "Retirando..." : "Retirar turno"}
                </Btn>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {openHistoryModal ? (
        <div style={S.modalOverlay} onClick={closeHistoryModal}>
          <div className="turnos-modal-full" style={{ ...S.modal, maxWidth: 950, width: "min(950px, 96vw)", display: "flex", flexDirection: "column", overflow: "hidden" }} onClick={e => e.stopPropagation()}>
            <div style={{ ...S.modalHeader, flexShrink: 0, padding: "18px 22px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 42, height: 42, display: "grid", placeItems: "center", borderRadius: 12, background: "#eff6ff", color: "#1d4ed8" }}><i className="fa-solid fa-clock-rotate-left" /></div>
                <div>
                  <h3 style={{ ...S.modalTitle, fontSize: 19 }}>Historial de cambios</h3>
                  <div style={{ marginTop: 3, fontSize: 13, color: "#64748b" }}>{historyTurno?.nombre || "—"} · Registro de movimientos del turno</div>
                </div>
              </div>
              <button type="button" style={S.xBtn} onClick={closeHistoryModal} aria-label="Cerrar">✕</button>
            </div>
            <div style={{ overflowY: "auto", padding: "16px 22px 22px", background: "#f8fafc", flex: 1 }}>
              {historyError && <div role="alert" style={{ padding: 14, background: "#fef2f2", color: "#b91c1c", borderRadius: 12 }}>{historyError}</div>}
              {historyLoading && <div style={{ padding: 22, color: "#64748b" }}>Cargando movimientos…</div>}
              {!historyLoading && !historyError && historyItems.length === 0 && <div style={{ padding: 24, textAlign: "center", color: "#64748b" }}>Este turno todavía no tiene movimientos registrados.</div>}
              {!historyLoading && historyItems.length > 0 && (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 15, flexWrap: "wrap" }}>
                    <div style={{ fontSize: 13, color: "#475569" }}><strong>{historyItems.length}</strong> movimiento{historyItems.length === 1 ? "" : "s"} registrado{historyItems.length === 1 ? "" : "s"}</div>
                    <div style={{ fontSize: 11, color: "#64748b" }}>Orden cronológico · Los horarios anteriores se conservan</div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    {historyItems.map((item, ix) => {
                      const wasRetirement = item.action === "updated" && item.changes?.nombre_historico?.after != null && item.changes?.nombre_historico?.before == null;
                      const color = wasRetirement ? { label: "Retirado", color: "#9a3412", background: "#fff7ed", border: "#fdba74" } : historyActionInfo(item.action);
                      const isCreated = item.action === "created" || item.action === "deleted";
                      const values = isCreated ? (item.snapshot || {}) : (item.changes || {});
                      const weeklyValue = values.horario_semanal;
                      const rawWeek = isCreated ? parseHistoryWeek(weeklyValue) : null;
                      const fields = Object.entries(values).filter(([key]) => key !== "horario_semanal");
                      const isExpanded = historyExpanded[item.id] ?? (ix === historyItems.length - 1);
                      return (
                        <section key={item.id} style={{ background: "white", borderRadius: 15, border: "1px solid #e2e8f0", boxShadow: "0 2px 10px rgba(15,23,42,0.035)", overflow: "hidden" }}>
                          <button type="button" onClick={() => setHistoryExpanded(prev => ({ ...prev, [item.id]: !isExpanded }))} aria-expanded={isExpanded}
                            style={{ display: "flex", width: "100%", padding: "15px 17px", alignItems: "center", gap: 12, border: "none", background: "white", cursor: "pointer", textAlign: "left", flexWrap: "wrap" }}>
                            <span style={{ display: "grid", placeItems: "center", width: 34, height: 34, borderRadius: 10, background: color.background, color: color.color, flexShrink: 0 }}>
                              <i className={`fa-solid ${wasRetirement ? "fa-box-archive" : item.action === "created" ? "fa-plus" : item.action === "deleted" ? "fa-trash" : "fa-pen"}`} />
                            </span>
                            <span style={{ flex: 1, minWidth: 160 }}>
                              <span style={{ display: "block", fontSize: 14, fontWeight: 900, color: "#0f172a" }}>{wasRetirement ? "Retiro del turno" : item.action === "created" ? "Creación del turno" : item.action === "deleted" ? "Eliminación del turno" : weeklyValue ? "Actualización de jornada semanal" : "Modificación de datos del turno"}</span>
                              <span style={{ display: "block", fontSize: 11, marginTop: 3, color: "#64748b" }}>{formatHistoryDateTime(item.created_at)}</span>
                            </span>
                            <span style={{ border: `1px solid ${color.border}`, color: color.color, background: color.background, padding: "4px 9px", borderRadius: 999, fontSize: 11, fontWeight: 800 }}>{color.label}</span>
                            <i className={`fa-solid ${isExpanded ? "fa-chevron-up" : "fa-chevron-down"}`} style={{ color: "#94a3b8", marginLeft: 4 }} />
                          </button>
                          {isExpanded && (
                            <div style={{ padding: "0 17px 18px", borderTop: "1px solid #f1f5f9" }}>
                              <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 7, margin: "13px 0 15px", fontSize: 12, color: "#475569" }}>
                                <i className="fa-solid fa-user-pen" style={{ color: "#64748b" }} />
                                <span><strong>Realizado por:</strong> {item.actor?.name || "Usuario no disponible"}</span>
                                {item.actor?.email && <span style={{ color: "#64748b", overflowWrap: "anywhere" }}>({item.actor.email})</span>}
                              </div>
                              {fields.length > 0 && (
                                <div style={{ marginBottom: 15 }}>
                                  <div style={{ fontSize: 12, fontWeight: 900, color: "#334155", marginBottom: 9 }}>Datos {isCreated ? "registrados" : "modificados"}</div>
                                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(195px,1fr))", gap: 8 }}>
                                    {fields.map(([field, value]) => {
                                      const before = isCreated ? null : value?.before;
                                      const after = isCreated ? value : value?.after;
                                      return (
                                        <div key={field} style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: "10px 12px", minWidth: 0 }}>
                                          <div style={{ color: "#64748b", fontSize: 11, fontWeight: 800, marginBottom: 5 }}>{historyFieldLabel(field)}</div>
                                          {!isCreated && <div style={{ color: "#64748b", fontSize: 12, overflowWrap: "anywhere" }}>{historyValue(field, before)} <i className="fa-solid fa-arrow-right" style={{ margin: "0 5px", fontSize: 10 }} /></div>}
                                          <div style={{ color: isCreated ? "#0f172a" : "#166534", fontWeight: 800, fontSize: 13, overflowWrap: "anywhere" }}>{historyValue(field, after)}</div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                              {weeklyValue && (
                                <div>
                                  <div style={{ fontSize: 12, fontWeight: 900, color: "#334155", marginBottom: 9 }}>Configuración semanal</div>
                                  {isCreated && rawWeek ? (
                                    <HistoryWeekTable week={rawWeek} />
                                  ) : !isCreated ? (
                                    <HistoryWeekChange value={weeklyValue} />
                                  ) : <div style={{ color: "#64748b", fontSize: 12 }}>Esta versión antigua no incluye el detalle semanal estructurado.</div>}
                                </div>
                              )}
                              {fields.length === 0 && !weeklyValue && <div style={{ color: "#64748b", fontSize: 12 }}>No hay detalle de cambios disponible para este movimiento.</div>}
                            </div>
                          )}
                        </section>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
            <div style={{ ...S.modalFooter, flexShrink: 0, padding: "13px 20px" }}><Btn type="button" onClick={closeHistoryModal}>Cerrar</Btn></div>
          </div>
        </div>
      ) : null}
    </div>
  );
}