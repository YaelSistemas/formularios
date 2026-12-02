import React, { useEffect, useMemo, useRef, useState } from "react";
import { apiGet, apiPost } from "../../services/api";
import SST_POP_TA_07_FO_01_Inspeccion_de_Compresor from "../user/forms/layouts/SST_POP_TA_07_FO_01_Inspeccion_de_Compresor";
import SST_POP_TA_08_FO_01_Checklist_de_Herramienta_Electrica_Portatil from "../user/forms/layouts/SST_POP_TA_08_FO_01_Checklist_de_Herramienta_Electrica_Portatil";
import SST_POP_TA_05_FO_03_Checklist_Maquina_de_Soldar from "../user/forms/layouts/SST_POP_TA_05_FO_03_Checklist_Maquina_de_Soldar";
import SST_POP_TA_05_FO_02_Inspeccion_de_Equipo_de_Oxicorte from "../user/forms/layouts/SST_POP_TA_05_FO_02_Inspeccion_de_Equipo_de_Oxicorte";
import SST_POP_TA_04_FO_04_Checklist_Linea_Retractil_y_Puntos_Fijos from "../user/forms/layouts/SST_POP_TA_04_FO_04_Checklist_Linea_Retractil_y_Puntos_Fijos";
import SST_POP_TA_04_FO_03_Inspeccion_de_Linea_de_Vida from "../user/forms/layouts/SST_POP_TA_04_FO_03_Inspeccion_de_Linea_de_Vida";
import SST_POP_TA_04_FO_02_Inspeccion_de_Arnes_de_Seguridad from "../user/forms/layouts/SST_POP_TA_04_FO_02_Inspeccion_de_Arnes_de_Seguridad";
import SST_POP_TA_04_FO_01_Checklist_de_Sand_Blast from "../user/forms/layouts/SST_POP_TA_04_FO_01_Checklist_de_Sand_Blast";
import SST_POP_TA_01_FO_08_Checklist_de_Tirfor from "../user/forms/layouts/SST_POP_TA_01_FO_08_Checklist_de_Tirfor";
import SST_POP_TA_01_FO_07_Checklist_de_Tecle from "../user/forms/layouts/SST_POP_TA_01_FO_07_Checklist_de_Tecle";
import SST_POP_TA_01_FO_06_Checklist_de_Polipasto_Manual_de_Cadena from "../user/forms/layouts/SST_POP_TA_01_FO_06_Checklist_de_Polipasto_Manual_de_Cadena";
import SST_POP_TA_01_FO_04_Checklist_de_Inspeccion_de_Escaleras_Portatiles from "../user/forms/layouts/SST_POP_TA_01_FO_04_Checklist_de_Inspeccion_de_Escaleras_Portatiles";
import SST_POP_TA_01_FO_03_Inspeccion_de_Equipo_de_Proteccion_Personal from "../user/forms/layouts/SST_POP_TA_01_FO_03_Inspeccion_de_Equipo_de_Proteccion_Personal";
import SST_PGI_TA_02_FO_04_Checklist_de_Unidades_Moviles from "../user/forms/layouts/SST_PGI_TA_02_FO_04_Checklist_de_Unidades_Moviles";
import SST_PGI_TA_02_FO_03_Checklist_de_Botiquines from "../user/forms/layouts/SST_PGI_TA_02_FO_03_Checklist_de_Botiquines";
import SST_PGI_TA_02_FO_02_Checklist_de_Extintor from "../user/forms/layouts/SST_PGI_TA_02_FO_02_Checklist_de_Extintor";
import SST_PGI_TA_01_FO_01_Boleta_de_Observaciones from "../user/forms/layouts/SST_PGI_TA_01_FO_01_Boleta_de_Observaciones";
import SGI_POP_LG_01_FO_09_Checklist_Eslingas_de_Cadenas from "../user/forms/layouts/SGI_POP_LG_01_FO_09_Checklist_Eslingas_de_Cadenas";
import SGI_POP_LG_01_FO_08_Inspeccion_de_Grua_Viajera from "../user/forms/layouts/SGI_POP_LG_01_FO_08_Inspeccion_de_Grua_Viajera";
import SGI_POP_LG_01_FO_06_Checklist_de_Mantenimiento_Grua_Viajera from "../user/forms/layouts/SGI_POP_LG_01_FO_06_Checklist_de_Mantenimiento_Grua_Viajera";
import SGI_POP_LG_01_FO_04_Checklist_de_Mantenimiento_Cortadora_de_Banda from "../user/forms/layouts/SGI_POP_LG_01_FO_04_Checklist_de_Mantenimiento_Cortadora_de_Banda";
import SGI_POP_LG_01_FO_03_Checklist_Semanal_Montacargas from "../user/forms/layouts/SGI_POP_LG_01_FO_03_Checklist_Semanal_Montacargas";
import SGI_POP_LG_01_07_Checklist_Mantenimiento_Sistema_Electrico from "../user/forms/layouts/SGI_POP_LG_01_07_Checklist_Mantenimiento_Sistema_Electrico";
import SGI_POP_GT_01_FO_11_Checklist_de_Inspeccion_de_Estrobos from "../user/forms/layouts/SGI_POP_GT_01_FO_11_Checklist_de_Inspeccion_de_Estrobos";
import SGI_POP_GT_01_FO_10_Checklist_Inspeccion_de_Eslingas from "../user/forms/layouts/SGI_POP_GT_01_FO_10_Checklist_Inspeccion_de_Eslingas";
import SGI_POP_GT_01_FO_09_Checklist_de_Prensas from "../user/forms/layouts/SGI_POP_GT_01_FO_09_Checklist_de_Prensas";
import SGI_POP_GT_01_FO_08_Lista_de_Herramientas_Materiales from "../user/forms/layouts/SGI_POP_GT_01_FO_08_Lista_de_Herramientas_Materiales";
import SGI_POP_FO_01_Checklist_de_Prensas_para_Pasamanos from "../user/forms/layouts/SGI_POP_FO_01_Checklist_de_Prensas_para_Pasamanos";
import SGI_PGI_TA_04_FO_02_Checklist_de_Inspeccion_de_Lavaojos_de_Emergencia from "../user/forms/layouts/SGI_PGI_TA_04_FO_02_Checklist_de_Inspeccion_de_Lavaojos_de_Emergencia";
import SGI_PGI_TA_04_FO_01_Checklist_de_Detectores_de_Humo from "../user/forms/layouts/SGI_PGI_TA_04_FO_01_Checklist_de_Detectores_de_Humo";
import SGI_POP_FO_05_Reporte_de_Mantenimiento_de_Prensas from "../user/forms/layouts/SGI_POP_FO_05_Reporte_de_Mantenimiento_de_Prensas";

export default function AdminForms() {
  const [err, setErr] = useState("");
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const getStoredUser = () => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  };

  const normalizeRoles = (user) => {
    if (!user) return [];

    const rolesFromArray = Array.isArray(user.roles)
      ? user.roles
          .map((r) => (typeof r === "string" ? r : r?.name))
          .filter(Boolean)
      : [];

    const roleSingle = user.role
      ? [typeof user.role === "string" ? user.role : user.role?.name].filter(Boolean)
      : [];

    return [...new Set([...rolesFromArray, ...roleSingle])];
  };

  const normalizePermissions = (user) => {
    if (!user) return [];

    const directPermissions = Array.isArray(user.permissions)
      ? user.permissions
          .map((p) => (typeof p === "string" ? p : p?.name))
          .filter(Boolean)
      : [];

    return [...new Set(directPermissions)];
  };

  const me = getStoredUser();

  const isAdmin =
    !!me?.is_admin ||
    normalizeRoles(me).some((r) => String(r).toLowerCase() === "administrador");

  const hasPermission = (permission) => {
    if (isAdmin) return true;
    return normalizePermissions(me).includes(permission);
  };

  const canViewFormsAdmin = hasPermission("formularios.admin.view");
  const canAssignForms = hasPermission("formularios.admin.assign");
  const canPublishForms = hasPermission("formularios.admin.publish");
  const canViewFormsHistory = isAdmin;
  const canShowActionsColumn =
    canViewFormsAdmin || canAssignForms || canPublishForms;

  const [forms, setForms] = useState([]);
  const [loadingForms, setLoadingForms] = useState(false);

  const [qDraft, setQDraft] = useState("");
  const [q, setQ] = useState("");

  const [perPage, setPerPage] = useState(25);
  const [page, setPage] = useState(1);

  const [openPreview, setOpenPreview] = useState(false);
  const [previewForm, setPreviewForm] = useState(null);

  const [publishingFormId, setPublishingFormId] = useState(null);
  const [unpublishingFormId, setUnpublishingFormId] = useState(null);

  const [openHistoryModal, setOpenHistoryModal] = useState(false);
  const [historyForm, setHistoryForm] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyItems, setHistoryItems] = useState([]);
  const [historyError, setHistoryError] = useState("");

  // versiones
  const [openVersionsModal, setOpenVersionsModal] = useState(false);
  const [versionsForm, setVersionsForm] = useState(null);
  const [versionsLoading, setVersionsLoading] = useState(false);
  const [versionsItems, setVersionsItems] = useState([]);
  const [pendingVersionsItems, setPendingVersionsItems] = useState([]);
  const [versionsToday, setVersionsToday] = useState("");
  const [versionsError, setVersionsError] = useState("");

  const [versionCreateDate, setVersionCreateDate] = useState("");
  const [versionCreateDescription, setVersionCreateDescription] = useState("");
  const [creatingVersion, setCreatingVersion] = useState(false);
  const [versionCreateError, setVersionCreateError] = useState("");

  const [editingVersionId, setEditingVersionId] = useState(null);
  const [versionEditDate, setVersionEditDate] = useState("");
  const [versionEditDescription, setVersionEditDescription] = useState("");
  const [updatingVersion, setUpdatingVersion] = useState(false);
  const [versionEditError, setVersionEditError] = useState("");

  // asignaciones
  const [openAssignments, setOpenAssignments] = useState(false);
  const [assignmentForm, setAssignmentForm] = useState(null);
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingAssignments, setLoadingAssignments] = useState(false);
  const [savingAssignments, setSavingAssignments] = useState(false);
  const [assignmentSearch, setAssignmentSearch] = useState("");
  const [selectedUserIds, setSelectedUserIds] = useState([]);

  const searchRef = useRef(null);
  const searchWasFocusedRef = useRef(false);

  const rememberFocus = () => {
    searchWasFocusedRef.current = true;
  };

  const restoreFocusIfNeeded = () => {
    const el = searchRef.current;
    if (!el) return;
    if (!searchWasFocusedRef.current) return;

    requestAnimationFrame(() => {
      el.focus({ preventScroll: true });
      try {
        const len = el.value?.length ?? 0;
        el.setSelectionRange(len, len);
      } catch {
        //
      }
    });
  };

  const showToast = (type, text) => {
    setToast({ type, text });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const loadAdminForms = async () => {
    setErr("");
    setLoadingForms(true);
    try {
      const data = await apiGet("/admin/forms");
      setForms(Array.isArray(data?.forms) ? data.forms : []);
    } catch (e) {
      setErr(e?.message || "Error cargando formularios (admin)");
    } finally {
      setLoadingForms(false);
    }
  };

  useEffect(() => {
    loadAdminForms();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setQ(qDraft.trim().toLowerCase());
    }, 250);
    return () => clearTimeout(t);
  }, [qDraft]);

  useEffect(() => {
    restoreFocusIfNeeded();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qDraft]);

  const filteredForms = useMemo(() => {
    if (!q) return forms;
    return forms.filter((f) => {
      const title = String(f?.title || "").toLowerCase();
      const codeKey = String(f?.payload?._code_key || "").toLowerCase();
      return title.includes(q) || codeKey.includes(q);
    });
  }, [forms, q]);

  const totalItems = filteredForms.length;
  const lastPage = Math.max(1, Math.ceil(totalItems / perPage));
  const safePage = Math.min(page, lastPage);
  const canPrev = safePage > 1;
  const canNext = safePage < lastPage;

  const paginatedForms = useMemo(() => {
    const start = (safePage - 1) * perPage;
    return filteredForms.slice(start, start + perPage);
  }, [filteredForms, safePage, perPage]);

  useEffect(() => {
    if (page > lastPage) {
      setPage(lastPage);
    }
  }, [page, lastPage]);

  useEffect(() => {
    if (
      openPreview ||
      openAssignments ||
      openHistoryModal ||
      openVersionsModal
    ) {
      return;
    }
    if (!searchWasFocusedRef.current) return;

    const el = searchRef.current;
    if (!el) return;
    if (document.activeElement === el) return;

    el.focus({ preventScroll: true });
    try {
      const len = el.value?.length ?? 0;
      el.setSelectionRange(len, len);
    } catch {
      //
    }
  }, [
    loadingForms,
    forms,
    q,
    qDraft,
    filteredForms.length,
    openPreview,
    openAssignments,
    openHistoryModal,
    openVersionsModal,
    ]);

  const openPreviewModal = async (f) => {
    if (!canViewFormsAdmin) {
      setErr("No tienes permiso para ver formularios.");
      return;
    }

    setErr("");
    setPreviewForm(null);
    setOpenPreview(true);

    try {
      if (f?.payload?.fields?.length) {
        setPreviewForm(f);
        return;
      }
      const data = await apiGet(`/admin/forms/${f.id}`);
      setPreviewForm(data?.form || null);
    } catch {
      setPreviewForm(f || null);
    }
  };

  const closePreviewModal = () => {
    setOpenPreview(false);
    setPreviewForm(null);
  };

  const closeHistoryModal = () => {
    setOpenHistoryModal(false);
    setHistoryForm(null);
    setHistoryItems([]);
    setHistoryError("");
    setHistoryLoading(false);
  };

  const openHistory = async (f) => {
    if (!canViewFormsHistory) {
      setErr("No tienes permiso para ver el historial de formularios.");
      return;
    }

    setErr("");
    setHistoryForm(f);
    setHistoryItems([]);
    setHistoryError("");
    setOpenHistoryModal(true);
    setHistoryLoading(true);

    try {
      const data = await apiGet(`/admin/forms/${f.id}/history`);
      setHistoryItems(Array.isArray(data?.history) ? data.history : []);
    } catch (e) {
      setHistoryError(e?.message || "Error cargando historial del formulario");
    } finally {
      setHistoryLoading(false);
    }
  };

  const closeVersionsModal = () => {
    setOpenVersionsModal(false);
    setVersionsForm(null);
    setVersionsItems([]);
    setPendingVersionsItems([]);
    setVersionsToday("");
    setVersionsError("");
    setVersionsLoading(false);
  
    setVersionCreateDate("");
    setVersionCreateDescription("");
    setCreatingVersion(false);
    setVersionCreateError("");

    setEditingVersionId(null);
    setVersionEditDate("");
    setVersionEditDescription("");
    setUpdatingVersion(false);
    setVersionEditError("");
  };
  
  const openVersions = async (f) => {
    if (!canViewFormsAdmin) {
      setErr(
        "No tienes permiso para ver las versiones del formulario."
      );
      return;
    }
  
    setErr("");
    setVersionsForm(f);
    setVersionsItems([]);
    setPendingVersionsItems([]);
    setVersionsToday("");
    setVersionsError("");
    
    setVersionCreateDate("");
    setVersionCreateDescription("");
    setVersionCreateError("");
    setCreatingVersion(false);
    
    setEditingVersionId(null);
    setVersionEditDate("");
    setVersionEditDescription("");
    setUpdatingVersion(false);
    setVersionEditError("");
    
    setOpenVersionsModal(true);
  
    try {
      const data = await apiGet(
        `/admin/forms/${f.id}/versions`
      );
  
      setVersionsItems(
        Array.isArray(data?.versions)
          ? data.versions
          : []
      );
  
      setPendingVersionsItems(
        Array.isArray(data?.pending_versions)
          ? data.pending_versions
          : []
      );
  
      setVersionsToday(
        String(data?.today || "")
      );
    } catch (e) {
      setVersionsError(
        e?.message ||
          "Error cargando versiones del formulario"
      );
    } finally {
      setVersionsLoading(false);
    }
  };

  const createPendingVersion = async (version) => {
    if (!versionsForm?.id || !version?.version_key) {
      return;
    }
  
    if (!versionCreateDate) {
      setVersionCreateError(
        "Selecciona la fecha de inicio de la nueva versión."
      );
      return;
    }
  
    setVersionCreateError("");
    setCreatingVersion(true);
  
    try {
      await apiPost(
        `/admin/forms/${versionsForm.id}/versions`,
        {
          version_key: version.version_key,
          fecha_desde: versionCreateDate,
          descripcion:
            versionCreateDescription.trim() || null,
        }
      );
  
      showToast(
        "success",
        `✅ Versión V${version.version} creada correctamente`
      );
  
      /*
       * Recargamos las versiones para que:
       * - desaparezca la pendiente creada;
       * - cambie fecha_hasta de la anterior;
       * - aparezca la nueva versión.
       */
      const data = await apiGet(
        `/admin/forms/${versionsForm.id}/versions`
      );
  
      setVersionsItems(
        Array.isArray(data?.versions)
          ? data.versions
          : []
      );
  
      setPendingVersionsItems(
        Array.isArray(data?.pending_versions)
          ? data.pending_versions
          : []
      );
  
      setVersionsToday(
        String(data?.today || "")
      );
  
      setVersionCreateDate("");
      setVersionCreateDescription("");
    } catch (e) {
      setVersionCreateError(
        e?.message ||
          "Error creando la versión del formulario."
      );
    } finally {
      setCreatingVersion(false);
    }
  };

  const canEditScheduledVersion = (version) => {
    if (!isAdmin || !version) {
      return false;
    }
  
    const latestVersionNumber = versionsItems.reduce(
      (max, item) =>
        Math.max(max, Number(item?.version || 0)),
      0
    );
  
    return (
      String(version.status || "").toUpperCase() ===
        "PROGRAMADA" &&
      Number(version.submissions_count || 0) === 0 &&
      Number(version.version || 0) ===
        latestVersionNumber
    );
  };
  
  const startVersionEdit = (version) => {
    if (!canEditScheduledVersion(version)) {
      return;
    }
  
    setEditingVersionId(Number(version.id));
    setVersionEditDate(
      String(version.fecha_desde || "")
    );
    setVersionEditDescription(
      String(version.descripcion || "")
    );
    setVersionEditError("");
  };
  
  const cancelVersionEdit = () => {
    setEditingVersionId(null);
    setVersionEditDate("");
    setVersionEditDescription("");
    setVersionEditError("");
  };
  
  const updateScheduledVersion = async (version) => {
    if (
      !versionsForm?.id ||
      !version?.id
    ) {
      return;
    }
  
    if (!versionEditDate) {
      setVersionEditError(
        "Selecciona la nueva fecha de inicio."
      );
      return;
    }
  
    setVersionEditError("");
    setUpdatingVersion(true);
  
    try {
      await apiPost(
        `/admin/forms/${versionsForm.id}/versions/${version.id}/update`,
        {
          fecha_desde: versionEditDate,
          descripcion:
            versionEditDescription.trim() || null,
        }
      );
  
      showToast(
        "success",
        `✅ Versión V${version.version} actualizada correctamente`
      );
  
      const data = await apiGet(
        `/admin/forms/${versionsForm.id}/versions`
      );
  
      setVersionsItems(
        Array.isArray(data?.versions)
          ? data.versions
          : []
      );
  
      setPendingVersionsItems(
        Array.isArray(data?.pending_versions)
          ? data.pending_versions
          : []
      );
  
      setVersionsToday(
        String(data?.today || "")
      );
  
      setEditingVersionId(null);
      setVersionEditDate("");
      setVersionEditDescription("");
      setVersionEditError("");
    } catch (e) {
      setVersionEditError(
        e?.message ||
          "Error actualizando la versión."
      );
    } finally {
      setUpdatingVersion(false);
    }
  };

  const publishForm = async (f) => {
    if (!canPublishForms) {
      setErr("No tienes permiso para publicar formularios.");
      return;
    }

    setErr("");
    setPublishingFormId(f.id);
    try {
      await apiPost(`/admin/forms/${f.id}/publish`, {});
      showToast("success", "✅ Formulario publicado");
      await loadAdminForms();
    } catch (e) {
      setErr(e?.message || "Error publicando formulario");
    } finally {
      setPublishingFormId(null);
    }
  };

  const unpublishForm = async (f) => {
    if (!canPublishForms) {
      setErr("No tienes permiso para despublicar formularios.");
      return;
    }

    setErr("");
    setUnpublishingFormId(f.id);
    try {
      await apiPost(`/admin/forms/${f.id}/unpublish`, {});
      showToast("info", "📤 Formulario despublicado");
      await loadAdminForms();
    } catch (e) {
      setErr(e?.message || "Error despublicando formulario");
    } finally {
      setUnpublishingFormId(null);
    }
  };
  
  const openAssignmentsModal = async (f) => {
    if (!canAssignForms) {
      setErr("No tienes permiso para asignar formularios.");
      return;
    }
  
    setErr("");
    setAssignmentForm(f);
    setOpenAssignments(true);
    setAssignmentSearch("");
    setSelectedUserIds([]);
    setUsers([]);
  
    setLoadingUsers(true);
    setLoadingAssignments(true);
  
    try {
      // Cargar la primera página y las asignaciones actuales.
      const [firstPage, assignmentsResp] = await Promise.all([
        apiGet("/admin/users?per_page=100&page=1&q="),
        apiGet(`/admin/forms/${f.id}/assignments`),
      ]);
  
      // Laravel devuelve los usuarios dentro de "data".
      if (!Array.isArray(firstPage?.data)) {
        throw new Error(
          "La respuesta de usuarios no tiene el formato esperado."
        );
      }
  
      const totalPages = Number(firstPage.last_page);
  
      if (!Number.isSafeInteger(totalPages) || totalPages < 1) {
        throw new Error(
          "No se pudo determinar el total de páginas de usuarios."
        );
      }
  
      // Preparar las consultas de las páginas restantes.
      const requests = [];
  
      for (let page = 2; page <= totalPages; page++) {
        requests.push(
          apiGet(`/admin/users?per_page=100&page=${page}&q=`)
        );
      }
  
      // Descargar todas las páginas restantes.
      const remainingPages = await Promise.all(requests);
  
      // Reunir los usuarios de todas las páginas.
      const allUsers = [...firstPage.data];
  
      remainingPages.forEach((response) => {
        if (!Array.isArray(response?.data)) {
          throw new Error(
            "No se pudo cargar una de las páginas de usuarios."
          );
        }
  
        allUsers.push(...response.data);
      });
  
      // Evitar usuarios duplicados.
      const uniqueUsers = Array.from(
        new Map(
          allUsers.map((user) => [Number(user.id), user])
        ).values()
      );
  
      // Verificar que la descarga esté completa.
      const expectedTotal = Number(firstPage.total);
  
      if (
        !Number.isSafeInteger(expectedTotal) ||
        uniqueUsers.length !== expectedTotal
      ) {
        throw new Error(
          "La lista de usuarios está incompleta. " +
          "Vuelve a abrir las asignaciones."
        );
      }
  
      // Conservar las asignaciones que ya tenía el formulario.
      if (!Array.isArray(assignmentsResp?.user_ids)) {
        throw new Error(
          "No se pudieron recuperar las asignaciones existentes."
        );
      }
  
      const assignedIds = assignmentsResp.user_ids.map(
        (id) => Number(id)
      );
  
      // Roles permitidos para las asignaciones de formularios.
      const allowedRoles = [
        "supervisor_seguridad",
        "formularios_asistencia",
      ];
      
      // Filtrar usuarios que tengan al menos uno de los roles permitidos.
      const eligibleUsers = uniqueUsers.filter((user) =>
        normalizeRoles(user).some((role) =>
          allowedRoles.includes(String(role).trim().toLowerCase())
        )
      );
      
      // Actualizar la interfaz con los usuarios permitidos,
      // conservando todas las asignaciones existentes.
      setUsers(eligibleUsers);
      setSelectedUserIds(assignedIds);
  
    } catch (e) {
      setErr(
        e?.message ||
        "Error cargando usuarios y asignaciones."
      );
  
      // No permitir guardar desde una lista incompleta.
      setOpenAssignments(false);
      setAssignmentForm(null);
      setUsers([]);
      setSelectedUserIds([]);
  
    } finally {
      setLoadingUsers(false);
      setLoadingAssignments(false);
    }
  };

  const closeAssignmentsModal = () => {
    setOpenAssignments(false);
    setAssignmentForm(null);
    setUsers([]);
    setSelectedUserIds([]);
    setAssignmentSearch("");
  };

  const toggleUserSelection = (userId) => {
    const nId = Number(userId);
    setSelectedUserIds((prev) =>
      prev.includes(nId) ? prev.filter((id) => id !== nId) : [...prev, nId]
    );
  };

  const selectAllFilteredUsers = () => {
    const filteredIds = filteredUsers.map((u) => Number(u.id));
    setSelectedUserIds((prev) => {
      const merged = new Set([...prev, ...filteredIds]);
      return Array.from(merged);
    });
  };

  const clearAllFilteredUsers = () => {
    const filteredIds = filteredUsers.map((u) => Number(u.id));
    setSelectedUserIds((prev) => prev.filter((id) => !filteredIds.includes(Number(id))));
  };

  const saveAssignments = async () => {
    if (!canAssignForms) {
      setErr("No tienes permiso para asignar formularios.");
      return;
    }

    if (!assignmentForm?.id) return;

    setErr("");
    setSavingAssignments(true);

    try {
      await apiPost(`/admin/forms/${assignmentForm.id}/assignments`, {
        user_ids: selectedUserIds,
      });

      setForms((prev) =>
        prev.map((f) =>
          f.id === assignmentForm.id
            ? {
                ...f,
                assignments_count: selectedUserIds.length,
              }
            : f
        )
      );

      showToast("success", "✅ Asignaciones guardadas");
      closeAssignmentsModal();
    } catch (e) {
      setErr(e?.message || "Error guardando asignaciones");
    } finally {
      setSavingAssignments(false);
    }
  };

  const Badge = ({ children, variant = "default" }) => {
    const variants = {
      default: { border: "#e2e8f0", bg: "#f8fafc", fg: "#0f172a" },
      success: { border: "#86efac", bg: "#ecfdf5", fg: "#166534" },
      info: { border: "#93c5fd", bg: "#eff6ff", fg: "#1e40af" },
      danger: { border: "#fecaca", bg: "#fef2f2", fg: "#b91c1c" },
      warn: { border: "#fde68a", bg: "#fffbeb", fg: "#92400e" },
      violet: { border: "#c4b5fd", bg: "#f5f3ff", fg: "#6d28d9" },
    };
    const v = variants[variant] || variants.default;

    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "6px 10px",
          borderRadius: 999,
          border: `1px solid ${v.border}`,
          background: v.bg,
          fontSize: 12,
          fontWeight: 800,
          color: v.fg,
          whiteSpace: "nowrap",
          textAlign: "center",
        }}
      >
        {children}
      </span>
    );
  };

  const Card = ({ children, style }) => (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e2e8f0",
        borderRadius: 18,
        padding: 16,
        boxShadow: "0 8px 24px rgba(15, 23, 42, 0.05)",
        ...style,
      }}
    >
      {children}
    </div>
  );

  const Btn = ({ children, style, variant = "default", ...props }) => {
    const variants = {
      default: { border: "#cbd5e1", bg: "#fff", fg: "#0f172a" },
      primary: { border: "#bfdbfe", bg: "#eff6ff", fg: "#1d4ed8" },
      danger: { border: "#fecaca", bg: "#fef2f2", fg: "#b91c1c" },
      violet: { border: "#c4b5fd", bg: "#f5f3ff", fg: "#6d28d9" },
    };
    const v = variants[variant] || variants.default;

    return (
      <button
        {...props}
        style={{
          borderRadius: 12,
          border: `1px solid ${v.border}`,
          background: v.bg,
          color: v.fg,
          padding: "10px 14px",
          cursor: props.disabled ? "not-allowed" : "pointer",
          fontWeight: 800,
          opacity: props.disabled ? 0.7 : 1,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          transition: "0.2s ease",
          ...style,
        }}
      >
        {children}
      </button>
    );
  };

  const IconBtn = ({ children, variant = "default", title, style, ...props }) => {
    const variants = {
      default: { border: "#e2e8f0", bg: "#fff", fg: "#0f172a" },
      primary: { border: "#bfdbfe", bg: "#eff6ff", fg: "#1d4ed8" },
      danger: { border: "#fecaca", bg: "#fef2f2", fg: "#b91c1c" },
      violet: { border: "#c4b5fd", bg: "#f5f3ff", fg: "#6d28d9" },
    };
    const v = variants[variant] || variants.default;

    return (
      <button
        {...props}
        title={title}
        aria-label={title}
        style={{
          width: 38,
          height: 38,
          borderRadius: 12,
          border: `1px solid ${v.border}`,
          background: v.bg,
          color: v.fg,
          display: "grid",
          placeItems: "center",
          cursor: props.disabled ? "not-allowed" : "pointer",
          opacity: props.disabled ? 0.7 : 1,
          ...style,
        }}
      >
        {children}
      </button>
    );
  };

  const statusBadgeVariant = (status) => {
    if (status === "PUBLICADO") return "success";
    if (status === "BORRADOR") return "warn";
    if (status === "INACTIVO") return "danger";
    return "default";
  };

  const versionStatusBadgeVariant = (status) => {
    if (status === "VIGENTE") return "success";
    if (status === "PROGRAMADA") return "info";
    if (status === "HISTORICA") return "default";
    if (status === "PENDIENTE_BD") return "warn";
  
    return "default";
  };
  
  const formatVersionDate = (value) => {
    if (!value) return "Sin fecha final";
  
    const raw = String(value).slice(0, 10);
    const parts = raw.split("-");
  
    if (parts.length !== 3) {
      return raw;
    }
  
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  };

  const toastStyle = (() => {
    if (!toast) return {};
    const map = {
      success: { bg: "#ecfdf5", border: "#86efac", fg: "#166534" },
      info: { bg: "#eff6ff", border: "#93c5fd", fg: "#1e40af" },
      danger: { bg: "#fef2f2", border: "#fecaca", fg: "#b91c1c" },
    };
    return map[toast.type] || map.info;
  })();

  const S = {
    page: {
      display: "flex",
      flexDirection: "column",
      gap: 14,
    },
    headerTop: {
      display: "flex",
      justifyContent: "space-between",
      gap: 12,
      flexWrap: "wrap",
      alignItems: "center",
    },
    titleBlock: {
      display: "flex",
      flexDirection: "column",
      gap: 4,
    },
    filterRow: {
      display: "grid",
      gridTemplateColumns: "minmax(220px, 1fr) auto auto",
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
      padding: "11px 12px",
      borderRadius: 12,
      border: "1px solid #dbeafe",
      background: "#f8fafc",
      outline: "none",
      minHeight: 44,
    },
    select: {
      width: "100%",
      padding: "11px 12px",
      borderRadius: 12,
      border: "1px solid #dbeafe",
      background: "#f8fafc",
      outline: "none",
      minHeight: 44,
    },
    tableWrap: {
      width: "100%",
      overflowX: "auto",
      border: "1px solid #e2e8f0",
      borderRadius: 16,
    },
    table: {
      borderCollapse: "separate",
      borderSpacing: 0,
      width: "100%",
      minWidth: canViewFormsHistory ? 1080 : 920,
      background: "#fff",
    },
    th: {
      textAlign: "center",
      fontSize: 12,
      color: "#475569",
      padding: "14px 12px",
      borderBottom: "1px solid #e2e8f0",
      background: "#f8fafc",
      whiteSpace: "nowrap",
      fontWeight: 800,
      position: "sticky",
      top: 0,
      zIndex: 1,
      verticalAlign: "middle",
    },
    td: {
      padding: "14px 12px",
      borderBottom: "1px solid #f1f5f9",
      verticalAlign: "middle",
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
      justifyContent: "space-between",
    },
    modalOverlay: {
      position: "fixed",
      inset: 0,
      background: "rgba(2, 6, 23, 0.55)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 14,
      zIndex: 100,
    },
    modal: {
      width: "100%",
      maxWidth: 1180,
      maxHeight: "90vh",
      overflowY: "auto",
      background: "#fff",
      borderRadius: 18,
      border: "1px solid #e2e8f0",
      boxShadow: "0 25px 60px rgba(0,0,0,.18)",
    },
    assignmentsModal: {
      width: "100%",
      maxWidth: 980,
      maxHeight: "90vh",
      overflowY: "auto",
      background: "#fff",
      borderRadius: 18,
      border: "1px solid #e2e8f0",
      boxShadow: "0 25px 60px rgba(0,0,0,.18)",
    },
    historyModal: {
      width: "100%",
      maxWidth: 960,
      maxHeight: "90vh",
      overflowY: "auto",
      background: "#fff",
      borderRadius: 18,
      border: "1px solid #e2e8f0",
      boxShadow: "0 25px 60px rgba(0,0,0,.18)",
    },
    modalHeader: {
      padding: "16px 18px",
      borderBottom: "1px solid #e2e8f0",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      position: "sticky",
      top: 0,
      background: "#fff",
      zIndex: 1,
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
      flexDirection: "column",
      gap: 14,
    },
    modalFooter: {
      padding: 18,
      borderTop: "1px solid #e2e8f0",
      display: "flex",
      gap: 10,
      justifyContent: "flex-end",
      flexWrap: "wrap",
      position: "sticky",
      bottom: 0,
      background: "#fff",
    },
    xBtn: {
      border: "1px solid #e2e8f0",
      background: "#fff",
      borderRadius: 10,
      width: 38,
      height: 38,
      display: "grid",
      placeItems: "center",
      cursor: "pointer",
      fontWeight: 900,
    },
    previewWrap: {
      display: "grid",
      gridTemplateColumns: "1.05fr 0.95fr",
      gap: 14,
      alignItems: "start",
    },
    previewLeft: {
      border: "1px solid #e2e8f0",
      borderRadius: 16,
      padding: 16,
      background: "#fff",
      minHeight: 520,
    },
    previewRight: {
      border: "1px solid #e2e8f0",
      borderRadius: 16,
      background: "#fff",
      overflow: "hidden",
      minHeight: 520,
      display: "flex",
      flexDirection: "column",
    },
    previewRightTop: {
      padding: "12px 14px",
      borderBottom: "1px solid #e2e8f0",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      background: "#0f172a",
      color: "#fff",
      fontWeight: 800,
    },
    previewRightBody: {
      padding: 0,
      overflowY: "auto",
      maxHeight: 520,
      background: "#f8fafc",
    },
    roInput: {
      width: "100%",
      padding: "10px 12px",
      borderRadius: 12,
      border: "1px solid #e2e8f0",
      background: "#f8fafc",
      outline: "none",
    },
    assignmentsGrid: {
      display: "grid",
      gridTemplateColumns: "minmax(280px, 1fr) 1.1fr",
      gap: 14,
      alignItems: "start",
    },
    usersList: {
      border: "1px solid #e2e8f0",
      borderRadius: 16,
      overflow: "hidden",
      background: "#fff",
    },
    usersListBody: {
      maxHeight: 430,
      overflowY: "auto",
      display: "flex",
      flexDirection: "column",
    },
    userRow: {
      display: "flex",
      alignItems: "flex-start",
      gap: 12,
      padding: 12,
      borderBottom: "1px solid #f1f5f9",
    },
    summaryBox: {
      border: "1px solid #e2e8f0",
      borderRadius: 16,
      padding: 16,
      background: "#f8fafc",
      display: "flex",
      flexDirection: "column",
      gap: 12,
    },
    historyCard: {
      border: "1px solid #e2e8f0",
      borderRadius: 16,
      background: "#fff",
      overflow: "hidden",
    },
    historyCardHeader: {
      padding: "14px 16px",
      borderBottom: "1px solid #eef2f7",
      display: "flex",
      justifyContent: "space-between",
      gap: 12,
      alignItems: "flex-start",
      flexWrap: "wrap",
      background: "#f8fafc",
    },
    historyCardBody: {
      padding: 16,
      display: "flex",
      flexDirection: "column",
      gap: 12,
    },
    historyGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
      gap: 12,
    },
    historyFieldBox: {
      border: "1px solid #e2e8f0",
      borderRadius: 12,
      background: "#fff",
      padding: 12,
      display: "flex",
      flexDirection: "column",
      gap: 8,
    },
    historyFieldLabel: {
      fontSize: 12,
      color: "#64748b",
      fontWeight: 800,
    },
    historySectionTitle: {
      fontSize: 13,
      color: "#334155",
      fontWeight: 900,
      marginBottom: 2,
    },
    historyUsersWrap: {
      display: "flex",
      flexDirection: "column",
      gap: 8,
    },
    responsiveStyleTag: `
      @media (max-width: 980px) {
        .forms-preview-wrap {
          grid-template-columns: 1fr !important;
        }
        .forms-modal-full {
          max-width: 100% !important;
        }
        .forms-history-modal-full {
          max-width: 100% !important;
        }
        .forms-assignments-grid {
          grid-template-columns: 1fr !important;
        }
      }

      @media (max-width: 860px) {
        .forms-filter-row {
          grid-template-columns: 1fr !important;
        }
      }

      @media (max-width: 560px) {
        .forms-header-mobile {
          align-items: stretch !important;
        }
        .forms-header-mobile button {
          width: 100%;
        }
        .forms-pagination-mobile {
          justify-content: center !important;
        }
      }
    `,
  };

  const formatDate = (d) => {
    if (!d) return "—";
    const s = String(d);
    if (s.includes("T")) return s.replace("T", " ").slice(0, 16);
    return s;
  };

  const normalizeCodeKey = (value) => String(value || "").trim().toLowerCase();

  const buildPreviewAnswers = (fields = []) => {
    const result = {};
  
    fields.forEach((f) => {
      if (!f?.id) return;
  
      if (
        (f.type === "select" || f.type === "list") &&
        f.multiple
      ) {
        result[f.id] = [];
        return;
      }
  
      switch (f.type) {
        case "checkbox":
          result[f.id] = false;
          break;
  
        case "table":
          result[f.id] = [];
          break;
  
        default:
          result[f.id] = "";
          break;
      }
    });
  
    return result;
  };

  const enumeratedHistoryItems = useMemo(() => {
    const sorted = [...historyItems].sort((a, b) => {
      const aDate = a?.created_at ? new Date(a.created_at).getTime() : 0;
      const bDate = b?.created_at ? new Date(b.created_at).getTime() : 0;
      return aDate - bDate;
    });

    return sorted;
  }, [historyItems]);

  const getHistoryActionMeta = (action) => {
    if (action === "published") {
      return {
        label: "Publicado",
        tone: "success",
      };
    }

    if (action === "unpublished") {
      return {
        label: "Despublicado",
        tone: "warn",
      };
    }

    if (action === "assigned_users") {
      return {
        label: "Usuarios agregados",
        tone: "violet",
      };
    }

    if (action === "unassigned_users") {
      return {
        label: "Usuarios quitados",
        tone: "danger",
      };
    }

    return {
      label: action || "Movimiento",
      tone: "default",
    };
  };

  const renderHistoryUsers = (usersList = []) => {
    if (!Array.isArray(usersList) || !usersList.length) {
      return <div style={{ color: "#64748b" }}>Sin usuarios para mostrar.</div>;
    }

    return (
      <div style={S.historyUsersWrap}>
        {usersList.map((user, idx) => (
          <div
            key={`${user?.id ?? "user"}-${idx}`}
            style={{
              padding: "10px 12px",
              borderRadius: 12,
              border: "1px solid #e2e8f0",
              background: "#fff",
            }}
          >
            <div style={{ fontWeight: 800, color: "#0f172a" }}>
              {user?.name || "Sin nombre"}
            </div>
            <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
              {user?.email || "Sin correo"}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const PreviewRenderer = ({ form }) => {
    const fields = Array.isArray(form?.payload?.fields) ? form.payload.fields : [];
    if (!fields.length) {
      return <div style={{ color: "#64748b", fontSize: 13 }}>Este formulario no tiene campos.</div>;
    }

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: 14 }}>
        {fields.map((f) => {
          const label = f?.label || "Campo";
          const type = f?.type || "text";
          const required = !!f?.required;

          if (type === "static_text") {
            return (
              <div
                key={f.id}
                style={{
                  padding: 12,
                  border: "1px dashed #e2e8f0",
                  borderRadius: 12,
                  background: "#fff",
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>{label}</div>
                <div style={{ color: "#334155", fontSize: 13 }}>{f.text || "—"}</div>
              </div>
            );
          }

          if (type === "separator") {
            return (
              <div key={f.id} style={{ padding: "6px 0" }}>
                <div style={{ borderTop: "2px solid #e2e8f0" }} />
              </div>
            );
          }

          if (type === "fixed_image") {
            return (
              <div key={f.id}>
                <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>{label}</div>
                <div
                  style={{
                    border: "1px solid #e2e8f0",
                    borderRadius: 12,
                    overflow: "hidden",
                    background: "#f8fafc",
                  }}
                >
                  <div style={{ padding: 10, color: "#64748b", fontSize: 12 }}>
                    Imagen fija: {f.url || "—"}
                  </div>
                </div>
              </div>
            );
          }

          if (type === "fixed_file") {
            return (
              <div key={f.id}>
                <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>{label}</div>
                <div
                  style={{
                    padding: 10,
                    border: "1px solid #e2e8f0",
                    borderRadius: 12,
                    background: "#f8fafc",
                  }}
                >
                  Archivo fijo: {f.url || "—"}
                </div>
              </div>
            );
          }

          if (type === "radio") {
            const opts = Array.isArray(f?.options) ? f.options : [];
            return (
              <div key={f.id}>
                <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>
                  {label} {required ? <span style={{ color: "#dc2626" }}>*</span> : null}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {opts.map((o) => (
                    <label
                      key={o}
                      style={{ display: "flex", gap: 10, alignItems: "center", color: "#0f172a" }}
                    >
                      <input disabled type="radio" />
                      {o}
                    </label>
                  ))}
                </div>
              </div>
            );
          }

          if (type === "select" || type === "list") {
            const opts = Array.isArray(f?.options) ? f.options : [];
            return (
              <div key={f.id}>
                <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>
                  {label} {required ? <span style={{ color: "#dc2626" }}>*</span> : null}
                </div>
                <select disabled style={S.roInput}>
                  <option value="">Selecciona…</option>
                  {opts.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>
            );
          }

          if (type === "checkbox") {
            return (
              <div key={f.id} style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <input disabled type="checkbox" />
                <div style={{ fontSize: 13, fontWeight: 800 }}>
                  {label} {required ? <span style={{ color: "#dc2626" }}>*</span> : null}
                </div>
              </div>
            );
          }

          if (type === "textarea") {
            return (
              <div key={f.id}>
                <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>
                  {label} {required ? <span style={{ color: "#dc2626" }}>*</span> : null}
                </div>
                <textarea disabled rows={3} style={S.roInput} placeholder="—" />
              </div>
            );
          }

          if (type === "signature") {
            return (
              <div key={f.id}>
                <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>
                  {label} {required ? <span style={{ color: "#dc2626" }}>*</span> : null}
                </div>
                <div
                  style={{
                    border: "1px dashed #cbd5e1",
                    borderRadius: 12,
                    background: "#f8fafc",
                    padding: 14,
                    textAlign: "center",
                    color: "#64748b",
                    fontSize: 13,
                  }}
                >
                  Sin firma capturada
                </div>
              </div>
            );
          }

          if (type === "table") {
            const cols = Array.isArray(f?.columns) ? f.columns : [];
            return (
              <div key={f.id}>
                <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>
                  {label} {required ? <span style={{ color: "#dc2626" }}>*</span> : null}
                </div>
                <div style={{ border: "1px solid #e2e8f0", borderRadius: 12, overflow: "hidden" }}>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: `repeat(${Math.max(cols.length, 1)}, 1fr)`,
                    }}
                  >
                    {(cols.length ? cols : ["Columna"]).map((c) => (
                      <div
                        key={c}
                        style={{
                          padding: 10,
                          fontWeight: 800,
                          background: "#f8fafc",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        {c}
                      </div>
                    ))}
                  </div>
                  <div style={{ padding: 10, color: "#64748b" }}>Tabla (solo lectura)</div>
                </div>
              </div>
            );
          }

          const htmlType =
            type === "number"
              ? "number"
              : type === "date"
              ? "date"
              : type === "datetime"
              ? "datetime-local"
              : "text";

          return (
            <div key={f.id}>
              <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>
                {label} {required ? <span style={{ color: "#dc2626" }}>*</span> : null}
              </div>
              <input disabled type={htmlType} style={S.roInput} placeholder="—" />
            </div>
          );
        })}
      </div>
    );
  };

  const FORM_VISUAL_PREVIEWS = {
    sst_pop_ta_05_fo_02_inspeccion_de_equipo_de_oxicorte:
      SST_POP_TA_05_FO_02_Inspeccion_de_Equipo_de_Oxicorte,
      
    sst_pop_ta_05_fo_03_checklist_maquina_de_soldar:
      SST_POP_TA_05_FO_03_Checklist_Maquina_de_Soldar,

    sst_pop_ta_07_fo_01_inspeccion_de_compresor:
      SST_POP_TA_07_FO_01_Inspeccion_de_Compresor,

    sst_pop_ta_08_fo_01_checklist_herramienta_electrica_portatil:
      SST_POP_TA_08_FO_01_Checklist_de_Herramienta_Electrica_Portatil,

    sst_pop_ta_04_fo_04_checklist_linea_retractil_y_puntos_fijos:
      SST_POP_TA_04_FO_04_Checklist_Linea_Retractil_y_Puntos_Fijos,
    
    sst_pop_ta_04_fo_03_inspeccion_de_linea_de_vida:
      SST_POP_TA_04_FO_03_Inspeccion_de_Linea_de_Vida,
    
    sst_pop_ta_04_fo_02_inspeccion_de_arnes_de_seguridad:
      SST_POP_TA_04_FO_02_Inspeccion_de_Arnes_de_Seguridad,

    sst_pop_ta_04_fo_01_checklist_de_sand_blast:
      SST_POP_TA_04_FO_01_Checklist_de_Sand_Blast,

    sst_pop_ta_01_fo_08_checklist_de_tirfor:
      SST_POP_TA_01_FO_08_Checklist_de_Tirfor,

    sst_pop_ta_01_fo_07_checklist_de_tecle:
      SST_POP_TA_01_FO_07_Checklist_de_Tecle,

    sst_pop_ta_01_fo_06_checklist_de_polipasto_manual_de_cadena:
      SST_POP_TA_01_FO_06_Checklist_de_Polipasto_Manual_de_Cadena,

    sst_pop_ta_01_fo_04_checklist_de_inspeccion_de_escaleras_portatiles:
      SST_POP_TA_01_FO_04_Checklist_de_Inspeccion_de_Escaleras_Portatiles,

    sst_pop_ta_01_fo_03_inspeccion_de_equipo_de_proteccion_personal:
      SST_POP_TA_01_FO_03_Inspeccion_de_Equipo_de_Proteccion_Personal,

    sst_pgi_ta_02_fo_04_checklist_de_unidades_moviles:
      SST_PGI_TA_02_FO_04_Checklist_de_Unidades_Moviles,

    sst_pgi_ta_02_fo_03_checklist_de_botiquines:
      SST_PGI_TA_02_FO_03_Checklist_de_Botiquines,

    sst_pgi_ta_02_fo_02_checklist_de_extintor:
      SST_PGI_TA_02_FO_02_Checklist_de_Extintor,

    sst_pgi_ta_01_fo_01_boleta_de_observaciones:
      SST_PGI_TA_01_FO_01_Boleta_de_Observaciones,

    sgi_pop_lg_01_fo_09_checklist_eslingas_de_cadenas:
      SGI_POP_LG_01_FO_09_Checklist_Eslingas_de_Cadenas,

    sgi_pop_lg_01_fo_08_inspeccion_de_grua_viajera:
      SGI_POP_LG_01_FO_08_Inspeccion_de_Grua_Viajera,

    sgi_pop_lg_01_fo_06_checklist_de_mantenimiento_grua_viajera:
      SGI_POP_LG_01_FO_06_Checklist_de_Mantenimiento_Grua_Viajera,

    sgi_pop_lg_01_fo_04_checklist_de_mantenimiento_cortadora_de_banda:
      SGI_POP_LG_01_FO_04_Checklist_de_Mantenimiento_Cortadora_de_Banda,

    sgi_pop_lg_01_fo_03_checklist_semanal_montacargas:
      SGI_POP_LG_01_FO_03_Checklist_Semanal_Montacargas,

    sgi_pop_lg_01_07_checklist_mantenimiento_sistema_electrico:
      SGI_POP_LG_01_07_Checklist_Mantenimiento_Sistema_Electrico,

    sgi_pop_gt_01_fo_11_checklist_de_inspeccion_de_estrobos:
      SGI_POP_GT_01_FO_11_Checklist_de_Inspeccion_de_Estrobos,

    sgi_pop_gt_01_fo_10_checklist_inspeccion_de_eslingas:
      SGI_POP_GT_01_FO_10_Checklist_Inspeccion_de_Eslingas,

    sgi_pop_gt_01_fo_09_checklist_de_prensas:
      SGI_POP_GT_01_FO_09_Checklist_de_Prensas,

    sgi_pop_gt_01_fo_08_lista_de_herramientas_materiales:
      SGI_POP_GT_01_FO_08_Lista_de_Herramientas_Materiales,

    sgi_pop_fo_01_checklist_de_prensas_para_pasamanos:
      SGI_POP_FO_01_Checklist_de_Prensas_para_Pasamanos,

    sgi_pgi_ta_04_fo_02_checklist_de_inspeccion_de_lavaojos_de_emergencia:
      SGI_PGI_TA_04_FO_02_Checklist_de_Inspeccion_de_Lavaojos_de_Emergencia,

    sgi_pgi_ta_04_fo_01_checklist_de_detectores_de_humo:
      SGI_PGI_TA_04_FO_01_Checklist_de_Detectores_de_Humo,
    
    sgi_pop_fo_05_reporte_de_mantenimiento_de_prensas:
      SGI_POP_FO_05_Reporte_de_Mantenimiento_de_Prensas,
  };

  const FormVisualPreview = ({ form, onBack }) => {
    const fields = Array.isArray(form?.payload?.fields) ? form.payload.fields : [];
    const codeKey = normalizeCodeKey(form?.payload?._code_key);
    const PreviewComponent = FORM_VISUAL_PREVIEWS[codeKey];
    const previewAnswers = useMemo(() => buildPreviewAnswers(fields), [fields]);

    if (!PreviewComponent) {
      return <PreviewRenderer form={form} />;
    }

    return (
      <PreviewComponent
        form={form}
        fields={fields}
        answers={previewAnswers}
        setVal={() => {}}
        saving={false}
        isOnline={true}
        msg=""
        setMsg={() => {}}
        onBack={onBack}
        onSubmit={() => {}}
        readOnly={true}
        responseMeta={null}
        isEditing={false}
      />
    );
  };

  const filteredUsers = useMemo(() => {
    const term = assignmentSearch.trim().toLowerCase();
    if (!term) return users;

    return users.filter((u) => {
      const name = String(u?.name || "").toLowerCase();
      const email = String(u?.email || "").toLowerCase();

      const roles = Array.isArray(u?.roles)
        ? u.roles
            .map((r) => String(typeof r === "string" ? r : r?.name || ""))
            .join(" ")
            .toLowerCase()
        : String(u?.role || u?.role_name || "").toLowerCase();

      const empresas = Array.isArray(u?.empresas)
        ? u.empresas
            .map((e) => String(e?.nombre || e?.razon_social || ""))
            .join(" ")
            .toLowerCase()
        : String(u?.enterprise || u?.enterprise_name || "").toLowerCase();

      const grupos = Array.isArray(u?.grupos)
        ? u.grupos
            .map((g) => String(g?.nombre_mostrar || g?.nombre || ""))
            .join(" ")
            .toLowerCase()
        : String(u?.group || u?.group_name || "").toLowerCase();

      const unidades = Array.isArray(u?.unidades_servicio)
        ? u.unidades_servicio
            .map((us) => String(us?.nombre || ""))
            .join(" ")
            .toLowerCase()
        : String(u?.service_unit || u?.service_unit_name || u?.unidad_servicio || "").toLowerCase();

      return (
        name.includes(term) ||
        email.includes(term) ||
        roles.includes(term) ||
        empresas.includes(term) ||
        grupos.includes(term) ||
        unidades.includes(term)
      );
    });
  }, [users, assignmentSearch]);

  const selectedUsersPreview = useMemo(() => {
    const selectedSet = new Set(selectedUserIds.map((id) => Number(id)));
    return users.filter((u) => selectedSet.has(Number(u.id)));
  }, [users, selectedUserIds]);

  return (
    <div style={S.page}>
      <style>{S.responsiveStyleTag}</style>

      <Card>
        <div style={S.headerTop} className="forms-header-mobile">
          <div style={S.titleBlock}>
            <h2 style={{ margin: 0, fontSize: 24, color: "#0f172a" }}>Formularios</h2>
            <div style={{ fontSize: 13, color: "#64748b" }}>
              Formularios definidos por código. Solo puedes ver, publicar y asignar acceso.
            </div>
            <div style={{ fontSize: 12, color: "#64748b" }}>
              Total registrados: <b>{totalItems}</b>
            </div>
          </div>
        </div>

        <div style={S.filterRow} className="forms-filter-row">
          <div>
            <div style={S.label}>Buscar formulario</div>
            <input
              ref={searchRef}
              value={qDraft}
              onFocus={rememberFocus}
              onClick={rememberFocus}
              onBlur={() => (searchWasFocusedRef.current = false)}
              onChange={(e) => {
                rememberFocus();
                setQDraft(e.target.value);
              }}
              placeholder="Buscar por título o clave"
              style={S.input}
            />
          </div>

          <div>
            <div style={S.label}>Por página</div>
            <select
              value={perPage}
              onChange={(e) => {
                setPage(1);
                setPerPage(Number(e.target.value));
              }}
              style={S.select}
            >
              <option value={5}>5 registros</option>
              <option value={10}>10 registros</option>
              <option value={20}>20 registros</option>
              <option value={25}>25 registros</option>
              <option value={50}>50 registros</option>
              <option value={75}>75 registros</option>
              <option value={100}>100 registros</option>
            </select>
          </div>

          <div>
            <div style={S.label}>Página actual</div>
            <div
              style={{
                ...S.input,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#fff",
                color: "#334155",
                fontWeight: 700,
              }}
            >
              {safePage} de {lastPage}
            </div>
          </div>
        </div>

        {toast ? (
          <div
            style={{
              marginTop: 14,
              padding: "10px 12px",
              borderRadius: 12,
              border: `1px solid ${toastStyle.border}`,
              background: toastStyle.bg,
              color: toastStyle.fg,
              fontWeight: 800,
            }}
          >
            {toast.text}
          </div>
        ) : null}

        {err ? (
          <div style={{ marginTop: 12, color: "#b91c1c", fontWeight: 800 }}>{err}</div>
        ) : null}
      </Card>

      <Card>
        {loadingForms ? (
          <div style={{ color: "#475569", fontWeight: 700 }}>Cargando formularios...</div>
        ) : (
          <>
            <div style={S.tableWrap}>
              <table style={S.table}>
                <thead>
                  <tr>
                    <th style={S.th}>Título</th>
                    <th style={S.th}>Status</th>
                    <th style={S.th}>Asignaciones</th>
                    <th style={S.th}>Fecha</th>
                    {canViewFormsHistory ? (
                      <th style={{ ...S.th, width: 160 }}>Historial</th>
                    ) : null}
                    {canShowActionsColumn ? (
                      <th style={{ ...S.th, width: 190 }}>Acciones</th>
                    ) : null}
                  </tr>
                </thead>
                <tbody>
                  {paginatedForms.length ? (
                    paginatedForms.map((f) => (
                      <tr key={f.id}>
                        <td style={S.td}>
                          <div style={{ fontWeight: 800 }}>{f.title}</div>
                          <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
                            {f?.payload?._code_key || "Sin clave"}
                          </div>
                        </td>

                        <td style={S.td}>
                          <div style={{ display: "flex", justifyContent: "center" }}>
                            <Badge variant={statusBadgeVariant(f.status)}>{f.status}</Badge>
                          </div>
                        </td>

                        <td style={S.td}>
                          <div style={{ display: "flex", justifyContent: "center" }}>
                            {Number(f?.assignments_count || 0) > 0 ? (
                              <Badge variant="violet">
                                {f.assignments_count} usuario{Number(f.assignments_count) === 1 ? "" : "s"}
                              </Badge>
                            ) : (
                              <Badge variant="default">Sin usuarios asignados</Badge>
                            )}
                          </div>
                        </td>

                        <td style={{ ...S.td, fontSize: 12, color: "#334155" }}>
                          {formatDate(f.created_at)}
                        </td>

                        {canViewFormsHistory ? (
                          <td style={{ ...S.td, textAlign: "center" }}>
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                              }}
                            >
                              <Btn
                                type="button"
                                onClick={() => openHistory(f)}
                                title="Ver historial"
                                variant="default"
                                style={{
                                  minWidth: 88,
                                  justifyContent: "center",
                                  padding: "6px 10px",
                                  margin: "0 auto",
                                  fontSize: 12,
                                  borderRadius: 9,
                                  gap: 5,
                                }}
                              >
                                <i className="fa-solid fa-clock-rotate-left" />
                                Historial
                              </Btn>
                            </div>
                          </td>
                        ) : null}

                        {canShowActionsColumn ? (
                          <td style={S.td}>
                            <div style={{ display: "inline-flex", gap: 8, flexWrap: "nowrap" }}>
                              {canViewFormsAdmin ? (
                                <IconBtn
                                  onClick={() => openPreviewModal(f)}
                                  title="Ver"
                                  variant="primary"
                                >
                                  <i className="fa-solid fa-eye" />
                                </IconBtn>
                              ) : null}

                              {canViewFormsAdmin ? (
                                <IconBtn
                                  onClick={() => openVersions(f)}
                                  title="Versiones"
                                  variant="default"
                                >
                                  <i className="fa-solid fa-code-branch" />
                                </IconBtn>
                              ) : null}

                              {canAssignForms ? (
                                <IconBtn
                                  onClick={() => openAssignmentsModal(f)}
                                  title="Asignaciones"
                                  variant="violet"
                                >
                                  <i className="fa-solid fa-user-check" />
                                </IconBtn>
                              ) : null}

                              {canPublishForms ? (
                                f.status !== "PUBLICADO" ? (
                                  <IconBtn
                                    onClick={() => publishForm(f)}
                                    disabled={publishingFormId === f.id}
                                    variant="default"
                                    title="Publicar"
                                  >
                                    <i className="fa-solid fa-cloud-arrow-up" />
                                  </IconBtn>
                                ) : (
                                  <IconBtn
                                    onClick={() => unpublishForm(f)}
                                    disabled={unpublishingFormId === f.id}
                                    variant="default"
                                    title="Despublicar"
                                  >
                                    <i className="fa-solid fa-cloud-arrow-down" />
                                  </IconBtn>
                                )
                              ) : null}
                            </div>
                          </td>
                        ) : null}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        style={S.td}
                        colSpan={
                          4 +
                          (canViewFormsHistory ? 1 : 0) +
                          (canShowActionsColumn ? 1 : 0)
                        }
                      >
                        Sin formularios
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: 10, fontSize: 12, color: "#64748b" }}>
              Tip: si un formulario no tiene usuarios asignados, no será visible para usuarios normales aunque esté publicado.
            </div>

            <div style={S.pagination} className="forms-pagination-mobile">
              <Btn
                disabled={!canPrev}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Anterior
              </Btn>

              <div style={{ fontSize: 13, color: "#475569", fontWeight: 700 }}>
                Mostrando página <b>{safePage}</b> de <b>{lastPage}</b>
              </div>

              <Btn
                disabled={!canNext}
                onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
              >
                Siguiente
              </Btn>
            </div>
          </>
        )}
      </Card>

      {openPreview && (
        <div style={S.modalOverlay} onClick={closePreviewModal}>
          <div
            style={S.modal}
            className="forms-modal-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div style={S.modalHeader}>
              <h3 style={S.modalTitle}>
                Vista del formulario {previewForm?.id ? `#${previewForm.id}` : ""}
              </h3>
              <button type="button" style={S.xBtn} onClick={closePreviewModal} aria-label="Cerrar">
                ✕
              </button>
            </div>

            <div style={S.modalBody}>
              {!previewForm ? (
                <div style={{ color: "#64748b", fontWeight: 800 }}>Cargando vista…</div>
              ) : (
                <div style={S.previewWrap} className="forms-preview-wrap">
                  <div style={S.previewLeft}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 10,
                        alignItems: "center",
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 12, color: "#64748b", fontWeight: 800 }}>
                          Formulario
                        </div>
                        <div style={{ fontSize: 18, fontWeight: 800, marginTop: 2 }}>
                          {previewForm.title || "—"}
                        </div>
                      </div>
                      <Badge variant={statusBadgeVariant(previewForm.status)}>
                        {previewForm.status || "—"}
                      </Badge>
                    </div>

                    <div style={{ marginTop: 14, borderTop: "1px solid #e2e8f0", paddingTop: 14 }}>
                      <div style={{ display: "grid", gap: 12 }}>
                        <div>
                          <div style={{ fontSize: 12, color: "#64748b", fontWeight: 800 }}>Creado</div>
                          <div style={{ fontWeight: 800 }}>{formatDate(previewForm.created_at)}</div>
                        </div>

                        <div>
                          <div style={{ fontSize: 12, color: "#64748b", fontWeight: 800 }}>ID</div>
                          <div style={{ fontWeight: 800 }}>{previewForm.id}</div>
                        </div>

                        <div>
                          <div style={{ fontSize: 12, color: "#64748b", fontWeight: 800 }}>Campos</div>
                          <div style={{ fontWeight: 800 }}>
                            {Array.isArray(previewForm?.payload?.fields)
                              ? previewForm.payload.fields.length
                              : 0}
                          </div>
                        </div>

                        <div>
                          <div style={{ fontSize: 12, color: "#64748b", fontWeight: 800 }}>
                            Clave código
                          </div>
                          <div style={{ fontWeight: 800 }}>
                            {previewForm?.payload?._code_key || "—"}
                          </div>
                        </div>

                        <div>
                          <div style={{ fontSize: 12, color: "#64748b", fontWeight: 800 }}>
                            Usuarios asignados
                          </div>
                          <div style={{ fontWeight: 800 }}>
                            {Number(previewForm?.assignments_count || 0)}
                          </div>
                        </div>
                      </div>

                      <div style={{ marginTop: 14, fontSize: 12, color: "#64748b" }}>
                        Esta vista es <b>solo lectura</b>.
                      </div>
                    </div>
                  </div>

                  <div style={S.previewRight}>
                    <div style={S.previewRightTop}>
                      <div
                        style={{
                          display: "flex",
                          gap: 10,
                          alignItems: "center",
                          minWidth: 0,
                        }}
                      >
                        <i className="fa-solid fa-file-lines" />
                        <div
                          style={{
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {previewForm.title || "Formulario"}
                        </div>
                      </div>
                      <i className="fa-solid fa-ellipsis-vertical" />
                    </div>
                    <div style={S.previewRightBody}>
                      <FormVisualPreview form={previewForm} onBack={closePreviewModal} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div style={S.modalFooter}>
              <Btn type="button" onClick={closePreviewModal}>
                Cerrar
              </Btn>
            </div>
          </div>
        </div>
      )}

      {openHistoryModal && (
        <div style={S.modalOverlay} onClick={closeHistoryModal}>
          <div
            style={S.historyModal}
            className="forms-history-modal-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div style={S.modalHeader}>
              <div>
                <h3 style={S.modalTitle}>
                  Historial de formulario
                  {historyForm?.title ? ` - ${historyForm.title}` : ""}
                </h3>
                <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
                  {historyForm?.title || "Formulario"}
                </div>
              </div>

              <button
                type="button"
                style={S.xBtn}
                onClick={closeHistoryModal}
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>

            <div style={S.modalBody}>
              {historyLoading ? (
                <div style={{ color: "#475569", fontWeight: 800 }}>Cargando historial...</div>
              ) : historyError ? (
                <div style={{ color: "#b91c1c", fontWeight: 800 }}>{historyError}</div>
              ) : enumeratedHistoryItems.length ? (
                enumeratedHistoryItems.map((item) => {
                  const meta = getHistoryActionMeta(item.action);
                  const usersList = Array.isArray(item?.details?.users)
                    ? item.details.users
                    : [];

                  return (
                    <div key={item.id} style={S.historyCard}>
                      <div style={S.historyCardHeader}>
                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                          <div
                            style={{
                              display: "flex",
                              gap: 8,
                              flexWrap: "wrap",
                              alignItems: "center",
                            }}
                          >
                            <Badge variant={meta.tone}>{meta.label}</Badge>
                            <Badge variant="default">{formatDate(item.created_at)}</Badge>
                          </div>

                          <div style={{ fontSize: 13, color: "#334155" }}>
                            <b>Por:</b> {item.actor?.name || "Sistema"}{" "}
                            {item.actor?.email ? `(${item.actor.email})` : ""}
                          </div>
                        </div>
                      </div>

                      <div style={S.historyCardBody}>
                        <div style={S.historyGrid}>
                          <div style={S.historyFieldBox}>
                            <div style={S.historyFieldLabel}>Formulario</div>
                            <div style={{ fontWeight: 800, color: "#0f172a" }}>
                              {item?.snapshot?.title || historyForm?.title || "—"}
                            </div>
                          </div>

                          <div style={S.historyFieldBox}>
                            <div style={S.historyFieldLabel}>Estado resultante</div>
                            <div>
                              <Badge variant={statusBadgeVariant(item?.snapshot?.status)}>
                                {item?.snapshot?.status || "—"}
                              </Badge>
                            </div>
                          </div>
                        </div>

                        {item.action === "assigned_users" || item.action === "unassigned_users" ? (
                          <>
                            <div style={S.historySectionTitle}>
                              {item.action === "assigned_users"
                                ? "Usuarios agregados a la asignación"
                                : "Usuarios retirados de la asignación"}
                            </div>
                            {renderHistoryUsers(usersList)}
                          </>
                        ) : (
                          <div style={{ color: "#475569", lineHeight: 1.6 }}>
                            {item.action === "published"
                              ? "Se publicó el formulario y quedó disponible para usuarios con asignación."
                              : item.action === "unpublished"
                              ? "Se despublicó el formulario y volvió a estado de borrador."
                              : "Movimiento registrado."}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div style={{ color: "#64748b", fontWeight: 700 }}>
                  Este formulario todavía no tiene movimientos registrados.
                </div>
              )}
            </div>

            <div style={S.modalFooter}>
              <Btn type="button" onClick={closeHistoryModal}>
                Cerrar
              </Btn>
            </div>
          </div>
        </div>
      )}

      {openVersionsModal && (
        <div
          style={S.modalOverlay}
          onClick={closeVersionsModal}
        >
          <div
            style={S.historyModal}
            className="forms-history-modal-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div style={S.modalHeader}>
              <div>
                <h3 style={S.modalTitle}>
                  Versiones del formulario
                </h3>
      
                <div
                  style={{
                    fontSize: 12,
                    color: "#64748b",
                    marginTop: 4,
                  }}
                >
                  {versionsForm?.title || "Formulario"}
                </div>
              </div>
      
              <button
                type="button"
                style={S.xBtn}
                onClick={closeVersionsModal}
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>
      
            <div style={S.modalBody}>
              {versionsToday ? (
                <div
                  style={{
                    padding: "12px 14px",
                    borderRadius: 12,
                    border: "1px solid #dbeafe",
                    background: "#eff6ff",
                    color: "#1e40af",
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  Fecha utilizada para determinar la vigencia:{" "}
                  <b>{formatVersionDate(versionsToday)}</b>
                </div>
              ) : null}
      
              {versionsLoading ? (
                <div
                  style={{
                    color: "#475569",
                    fontWeight: 800,
                  }}
                >
                  Cargando versiones...
                </div>
              ) : versionsError ? (
                <div
                  style={{
                    color: "#b91c1c",
                    fontWeight: 800,
                  }}
                >
                  {versionsError}
                </div>
              ) : (
                <>
                  {versionsItems.length ? (
                    versionsItems.map((version) => (
                      <div
                        key={version.id}
                        style={{
                          border: "1px solid #e2e8f0",
                          borderRadius: 16,
                          background: "#fff",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            padding: "14px 16px",
                            borderBottom: "1px solid #eef2f7",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            gap: 12,
                            flexWrap: "wrap",
                            background: "#f8fafc",
                          }}
                        >
                          <div>
                            <div
                              style={{
                                fontSize: 20,
                                fontWeight: 900,
                                color: "#0f172a",
                              }}
                            >
                              V{version.version}
                            </div>
      
                            <div
                              style={{
                                marginTop: 4,
                                fontSize: 12,
                                color: "#64748b",
                              }}
                            >
                              {version.version_key}
                            </div>
                          </div>
      
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                              flexWrap: "wrap",
                            }}
                          >
                            {canEditScheduledVersion(version) ? (
                              <Btn
                                type="button"
                                variant="violet"
                                onClick={() =>
                                  startVersionEdit(version)
                                }
                                disabled={updatingVersion}
                                style={{
                                  padding: "6px 10px",
                                  fontSize: 12,
                                }}
                              >
                                <i className="fa-solid fa-pen" />
                                Editar
                              </Btn>
                            ) : null}
                          
                            <Badge
                              variant={versionStatusBadgeVariant(
                                version.status
                              )}
                            >
                              {version.status}
                            </Badge>
                          </div>
                        </div>
      
                        <div
                          style={{
                            padding: 16,
                            display: "flex",
                            flexDirection: "column",
                            gap: 14,
                          }}
                        >
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns:
                                "repeat(auto-fit, minmax(180px, 1fr))",
                              gap: 12,
                            }}
                          >
                            <div style={S.historyFieldBox}>
                              <div style={S.historyFieldLabel}>
                                Vigente desde
                              </div>
                              <div style={{ fontWeight: 800 }}>
                                {formatVersionDate(
                                  version.fecha_desde
                                )}
                              </div>
                            </div>
      
                            <div style={S.historyFieldBox}>
                              <div style={S.historyFieldLabel}>
                                Vigente hasta
                              </div>
                              <div style={{ fontWeight: 800 }}>
                                {version.fecha_hasta
                                  ? formatVersionDate(
                                      version.fecha_hasta
                                    )
                                  : "Sin fecha final"}
                              </div>
                            </div>
      
                            <div style={S.historyFieldBox}>
                              <div style={S.historyFieldLabel}>
                                Registros
                              </div>
                              <div
                                style={{
                                  fontWeight: 900,
                                  fontSize: 18,
                                }}
                              >
                                {Number(
                                  version.submissions_count || 0
                                )}
                              </div>
                            </div>
      
                            <div style={S.historyFieldBox}>
                              <div style={S.historyFieldLabel}>
                                Coincidencia con código
                              </div>
      
                              <div>
                                {version.code_matches ? (
                                  <Badge variant="success">
                                    Correcta
                                  </Badge>
                                ) : (
                                  <Badge variant="danger">
                                    Inconsistente
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
      
                          <div style={S.historyFieldBox}>
                            <div style={S.historyFieldLabel}>
                              Descripción
                            </div>
      
                            <div
                              style={{
                                color: "#334155",
                                lineHeight: 1.6,
                              }}
                            >
                              {version.descripcion ||
                                "Sin descripción."}
                            </div>
                          </div>

                          {Number(editingVersionId) ===
                          Number(version.id) ? (
                            <div
                              style={{
                                padding: 14,
                                borderRadius: 12,
                                border: "1px solid #c4b5fd",
                                background: "#f5f3ff",
                                display: "flex",
                                flexDirection: "column",
                                gap: 12,
                              }}
                            >
                              <div
                                style={{
                                  fontWeight: 900,
                                  color: "#5b21b6",
                                }}
                              >
                                Editar V{version.version}
                              </div>
                          
                              <div>
                                <div style={S.label}>
                                  Nueva fecha de inicio *
                                </div>
                          
                                <input
                                  type="date"
                                  value={versionEditDate}
                                  onChange={(e) => {
                                    setVersionEditDate(
                                      e.target.value
                                    );
                                    setVersionEditError("");
                                  }}
                                  style={{
                                    ...S.input,
                                    background: "#fff",
                                  }}
                                  disabled={updatingVersion}
                                />
                              </div>
                          
                              <div>
                                <div style={S.label}>
                                  Descripción
                                </div>
                          
                                <textarea
                                  rows={3}
                                  value={versionEditDescription}
                                  onChange={(e) =>
                                    setVersionEditDescription(
                                      e.target.value
                                    )
                                  }
                                  style={{
                                    ...S.input,
                                    resize: "vertical",
                                    background: "#fff",
                                  }}
                                  disabled={updatingVersion}
                                />
                              </div>
                          
                              {versionEditError ? (
                                <div
                                  style={{
                                    padding: "10px 12px",
                                    borderRadius: 10,
                                    border: "1px solid #fecaca",
                                    background: "#fef2f2",
                                    color: "#b91c1c",
                                    fontWeight: 800,
                                    fontSize: 13,
                                  }}
                                >
                                  {versionEditError}
                                </div>
                              ) : null}
                          
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "flex-end",
                                  gap: 8,
                                  flexWrap: "wrap",
                                }}
                              >
                                <Btn
                                  type="button"
                                  onClick={cancelVersionEdit}
                                  disabled={updatingVersion}
                                >
                                  Cancelar
                                </Btn>
                          
                                <Btn
                                  type="button"
                                  variant="violet"
                                  onClick={() =>
                                    updateScheduledVersion(
                                      version
                                    )
                                  }
                                  disabled={
                                    updatingVersion ||
                                    !versionEditDate
                                  }
                                >
                                  {updatingVersion
                                    ? "Guardando..."
                                    : "Guardar cambios"}
                                </Btn>
                              </div>
                          
                              <div
                                style={{
                                  fontSize: 12,
                                  color: "#6d28d9",
                                  lineHeight: 1.5,
                                }}
                              >
                                Al cambiar la fecha de inicio,
                                la versión anterior terminará
                                automáticamente un día antes.
                              </div>
                            </div>
                          ) : null}

                          {String(version.status || "").toUpperCase() ===
                            "PROGRAMADA" &&
                          Number(version.submissions_count || 0) > 0 ? (
                            <div
                              style={{
                                padding: "10px 12px",
                                borderRadius: 10,
                                border: "1px solid #fed7aa",
                                background: "#fff7ed",
                                color: "#9a3412",
                                fontWeight: 700,
                                fontSize: 12,
                              }}
                            >
                              Fecha bloqueada: esta versión ya tiene{" "}
                              {Number(version.submissions_count || 0)}{" "}
                              registro(s) asociados.
                            </div>
                          ) : null}

                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns:
                                "repeat(auto-fit, minmax(240px, 1fr))",
                              gap: 12,
                            }}
                          >
                            <div style={S.historyFieldBox}>
                              <div style={S.historyFieldLabel}>
                                Layout
                              </div>
                              <div
                                style={{
                                  fontFamily: "monospace",
                                  fontSize: 12,
                                  overflowWrap: "anywhere",
                                }}
                              >
                                {version.layout_key}
                              </div>
                            </div>
      
                            <div style={S.historyFieldBox}>
                              <div style={S.historyFieldLabel}>
                                PDF
                              </div>
                              <div
                                style={{
                                  fontFamily: "monospace",
                                  fontSize: 12,
                                  overflowWrap: "anywhere",
                                }}
                              >
                                {version.pdf_view}
                              </div>
                            </div>
                          </div>
      
                          {!version.registered_in_code ? (
                            <div
                              style={{
                                padding: "12px 14px",
                                borderRadius: 12,
                                border: "1px solid #fecaca",
                                background: "#fef2f2",
                                color: "#b91c1c",
                                fontWeight: 800,
                              }}
                            >
                              Esta versión existe en la base de datos
                              pero ya no está registrada en código.
                            </div>
                          ) : null}
      
                          {version.registered_in_code &&
                          !version.code_matches ? (
                            <div
                              style={{
                                padding: "12px 14px",
                                borderRadius: 12,
                                border: "1px solid #fecaca",
                                background: "#fef2f2",
                                color: "#b91c1c",
                                fontWeight: 800,
                              }}
                            >
                              Los archivos registrados en código no
                              coinciden con los metadatos guardados
                              para esta versión.
                            </div>
                          ) : null}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div
                      style={{
                        color: "#64748b",
                        fontWeight: 700,
                      }}
                    >
                      Este formulario no tiene versiones registradas.
                    </div>
                  )}
      
                  {pendingVersionsItems.length ? (
                    <div
                      style={{
                        marginTop: 6,
                        display: "flex",
                        flexDirection: "column",
                        gap: 10,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 900,
                          color: "#92400e",
                        }}
                      >
                        Versiones pendientes de crear en la base
                      </div>
                  
                      {[...pendingVersionsItems]
                        .sort(
                          (a, b) =>
                            Number(a?.version || 0) -
                            Number(b?.version || 0)
                        )
                        .map((version, index) => {
                          const isNextVersion =
                            index === 0;
                  
                          return (
                            <div
                              key={version.version_key}
                              style={{
                                padding: 14,
                                borderRadius: 14,
                                border: "1px solid #fde68a",
                                background: "#fffbeb",
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  gap: 10,
                                  flexWrap: "wrap",
                                  alignItems: "center",
                                }}
                              >
                                <div>
                                  <div
                                    style={{
                                      fontWeight: 900,
                                      fontSize: 18,
                                    }}
                                  >
                                    V{version.version}
                                  </div>
                  
                                  <div
                                    style={{
                                      marginTop: 5,
                                      fontSize: 12,
                                      color: "#92400e",
                                      overflowWrap: "anywhere",
                                    }}
                                  >
                                    {version.version_key}
                                  </div>
                                </div>
                  
                                <Badge variant="warn">
                                  PENDIENTE
                                </Badge>
                              </div>
                  
                              <div
                                style={{
                                  marginTop: 12,
                                  display: "grid",
                                  gridTemplateColumns:
                                    "repeat(auto-fit, minmax(220px, 1fr))",
                                  gap: 10,
                                }}
                              >
                                <div style={S.historyFieldBox}>
                                  <div style={S.historyFieldLabel}>
                                    Layout
                                  </div>
                  
                                  <div
                                    style={{
                                      fontFamily: "monospace",
                                      fontSize: 12,
                                      overflowWrap: "anywhere",
                                    }}
                                  >
                                    {version.layout_key}
                                  </div>
                                </div>
                  
                                <div style={S.historyFieldBox}>
                                  <div style={S.historyFieldLabel}>
                                    PDF
                                  </div>
                  
                                  <div
                                    style={{
                                      fontFamily: "monospace",
                                      fontSize: 12,
                                      overflowWrap: "anywhere",
                                    }}
                                  >
                                    {version.pdf_view}
                                  </div>
                                </div>
                              </div>
                  
                              {isAdmin && isNextVersion ? (
                                <div
                                  style={{
                                    marginTop: 14,
                                    paddingTop: 14,
                                    borderTop:
                                      "1px solid #fde68a",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 12,
                                  }}
                                >
                                  <div
                                    style={{
                                      fontWeight: 900,
                                      color: "#78350f",
                                    }}
                                  >
                                    Crear V{version.version}
                                  </div>
                  
                                  <div>
                                    <div style={S.label}>
                                      Fecha de inicio *
                                    </div>
                  
                                    <input
                                      type="date"
                                      value={versionCreateDate}
                                      onChange={(e) => {
                                        setVersionCreateDate(
                                          e.target.value
                                        );
                  
                                        setVersionCreateError("");
                                      }}
                                      style={{
                                        ...S.input,
                                        background: "#fff",
                                      }}
                                      disabled={creatingVersion}
                                    />
                                  </div>
                  
                                  <div>
                                    <div style={S.label}>
                                      Descripción
                                    </div>
                  
                                    <textarea
                                      rows={3}
                                      value={
                                        versionCreateDescription
                                      }
                                      onChange={(e) => {
                                        setVersionCreateDescription(
                                          e.target.value
                                        );
                                      }}
                                      placeholder="Ej. Nueva revisión del formato..."
                                      style={{
                                        ...S.input,
                                        resize: "vertical",
                                        background: "#fff",
                                      }}
                                      disabled={creatingVersion}
                                    />
                                  </div>
                  
                                  {versionCreateError ? (
                                    <div
                                      style={{
                                        padding: "10px 12px",
                                        borderRadius: 10,
                                        border:
                                          "1px solid #fecaca",
                                        background: "#fef2f2",
                                        color: "#b91c1c",
                                        fontWeight: 800,
                                        fontSize: 13,
                                      }}
                                    >
                                      {versionCreateError}
                                    </div>
                                  ) : null}
                  
                                  <div
                                    style={{
                                      display: "flex",
                                      justifyContent:
                                        "flex-end",
                                    }}
                                  >
                                    <Btn
                                      type="button"
                                      variant="violet"
                                      onClick={() =>
                                        createPendingVersion(
                                          version
                                        )
                                      }
                                      disabled={
                                        creatingVersion ||
                                        !versionCreateDate
                                      }
                                    >
                                      {creatingVersion
                                        ? "Creando versión..."
                                        : `Crear V${version.version}`}
                                    </Btn>
                                  </div>
                  
                                  <div
                                    style={{
                                      fontSize: 12,
                                      color: "#92400e",
                                      lineHeight: 1.5,
                                    }}
                                  >
                                    Al crear esta versión, la
                                    versión anterior terminará
                                    automáticamente un día antes
                                    de la fecha seleccionada.
                                  </div>
                                </div>
                              ) : null}
                  
                              {!isNextVersion ? (
                                <div
                                  style={{
                                    marginTop: 12,
                                    fontSize: 12,
                                    color: "#92400e",
                                    fontWeight: 700,
                                  }}
                                >
                                  Primero debe crearse la versión
                                  pendiente anterior.
                                </div>
                              ) : null}
                            </div>
                          );
                        })}
                    </div>
                  ) : null}
                </>
              )}
            </div>
      
            <div style={S.modalFooter}>
              <Btn
                type="button"
                onClick={closeVersionsModal}
              >
                Cerrar
              </Btn>
            </div>
          </div>
        </div>
      )}

      {openAssignments && (
        <div style={S.modalOverlay} onClick={closeAssignmentsModal}>
          <div
            style={S.assignmentsModal}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={S.modalHeader}>
              <div>
                <h3 style={S.modalTitle}>
                  Asignaciones {assignmentForm?.id ? `#${assignmentForm.id}` : ""}
                </h3>
                <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
                  {assignmentForm?.title || "Formulario"}
                </div>
              </div>

              <button
                type="button"
                style={S.xBtn}
                onClick={closeAssignmentsModal}
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>

            <div style={S.modalBody}>
              {loadingUsers || loadingAssignments ? (
                <div style={{ color: "#64748b", fontWeight: 800 }}>
                  Cargando usuarios y asignaciones...
                </div>
              ) : (
                <div style={S.assignmentsGrid} className="forms-assignments-grid">
                  <div style={S.usersList}>
                    <div
                      style={{
                        padding: 14,
                        borderBottom: "1px solid #e2e8f0",
                        background: "#fff",
                      }}
                    >
                      <div style={{ fontSize: 12, color: "#64748b", fontWeight: 800, marginBottom: 6 }}>
                        Buscar usuario
                      </div>
                      <input
                        value={assignmentSearch}
                        onChange={(e) => setAssignmentSearch(e.target.value)}
                        placeholder="Buscar por nombre, correo, rol, unidad, empresa o grupo"
                        style={S.input}
                      />

                      <div
                        style={{
                          marginTop: 10,
                          display: "flex",
                          gap: 8,
                          flexWrap: "wrap",
                        }}
                      >
                        <Btn type="button" variant="violet" onClick={selectAllFilteredUsers}>
                          Seleccionar visibles
                        </Btn>
                        <Btn type="button" onClick={clearAllFilteredUsers}>
                          Quitar visibles
                        </Btn>
                      </div>
                    </div>

                    <div style={S.usersListBody}>
                      {filteredUsers.length ? (
                        filteredUsers.map((u) => {
                          const checked = selectedUserIds.includes(Number(u.id));

                          const roleLabel = Array.isArray(u?.roles)
                            ? u.roles
                                .map((r) => (typeof r === "string" ? r : r?.name))
                                .filter(Boolean)
                                .join(", ")
                            : u?.role || u?.role_name || "";

                          const empresaLabel = Array.isArray(u?.empresas)
                            ? u.empresas
                                .map((e) => e?.nombre || e?.razon_social)
                                .filter(Boolean)
                                .join(", ")
                            : u?.enterprise || u?.enterprise_name || "";

                          const grupoLabel = Array.isArray(u?.grupos)
                            ? u.grupos
                                .map((g) => g?.nombre_mostrar || g?.nombre)
                                .filter(Boolean)
                                .join(", ")
                            : u?.group || u?.group_name || "";

                          const unidadLabel = Array.isArray(u?.unidades_servicio)
                            ? u.unidades_servicio
                                .map((us) => us?.nombre)
                                .filter(Boolean)
                                .join(", ")
                            : u?.unidad_servicio || u?.service_unit || u?.service_unit_name || "";

                          return (
                            <label key={u.id} style={S.userRow}>
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleUserSelection(u.id)}
                                style={{ marginTop: 4 }}
                              />

                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontWeight: 800, color: "#0f172a" }}>
                                  {u.name || "Sin nombre"}
                                </div>
                                <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>
                                  {u.email || "Sin correo"}
                                </div>

                                <div
                                  style={{
                                    display: "flex",
                                    gap: 8,
                                    flexWrap: "wrap",
                                    marginTop: 8,
                                  }}
                                >
                                  {roleLabel ? <Badge variant="info">{roleLabel}</Badge> : null}
                                  {unidadLabel ? <Badge variant="default">{unidadLabel}</Badge> : null}
                                  {empresaLabel ? <Badge variant="default">{empresaLabel}</Badge> : null}
                                  {grupoLabel ? <Badge variant="default">{grupoLabel}</Badge> : null}
                                </div>
                              </div>
                            </label>
                          );
                        })
                      ) : (
                        <div style={{ padding: 14, color: "#64748b" }}>
                          No hay usuarios para mostrar.
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={S.summaryBox}>
                    <div>
                      <div style={{ fontSize: 12, color: "#64748b", fontWeight: 800 }}>
                        Resumen
                      </div>
                      <div style={{ fontSize: 22, fontWeight: 900, color: "#0f172a", marginTop: 4 }}>
                        {selectedUserIds.length}
                      </div>
                      <div style={{ fontSize: 13, color: "#475569" }}>
                        usuario{selectedUserIds.length === 1 ? "" : "s"} con acceso
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: 12, color: "#64748b", fontWeight: 800, marginBottom: 8 }}>
                        Comportamiento
                      </div>
                      <div style={{ fontSize: 13, color: "#334155", lineHeight: 1.6 }}>
                        Si no guardas usuarios aquí, el formulario no será visible para usuarios normales, aunque esté publicado. Solo el administrador podrá verlo.
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: 12, color: "#64748b", fontWeight: 800, marginBottom: 8 }}>
                        Seleccionados
                      </div>

                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 8,
                          maxHeight: 260,
                          overflowY: "auto",
                        }}
                      >
                        {selectedUsersPreview.length ? (
                          selectedUsersPreview.map((u) => (
                            <div
                              key={u.id}
                              style={{
                                padding: "10px 12px",
                                borderRadius: 12,
                                border: "1px solid #e2e8f0",
                                background: "#fff",
                              }}
                            >
                              <div style={{ fontWeight: 800 }}>{u.name || "Sin nombre"}</div>
                              <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                                {u.email || "Sin correo"}
                              </div>
                            </div>
                          ))
                        ) : (
                          <div style={{ color: "#64748b", fontSize: 13 }}>
                            No hay usuarios seleccionados. En ese caso, el formulario quedará oculto para usuarios normales.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div style={S.modalFooter}>
              <Btn type="button" onClick={closeAssignmentsModal}>
                Cancelar
              </Btn>
              <Btn
                type="button"
                variant="violet"
                onClick={saveAssignments}
                disabled={savingAssignments}
              >
                {savingAssignments ? "Guardando..." : "Guardar asignaciones"}
              </Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}