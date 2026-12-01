import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  ScrollView,
  Alert,
  StyleSheet,
} from 'react-native';
import { apiFetch } from '../services/api';

export default function InventarioScreen() {
  const [items, setItems] = useState([]);
  const [deportes, setDeportes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroDeporte, setFiltroDeporte] = useState('');
  const [soloDisponibles, setSoloDisponibles] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Vista / Modal de solicitud de préstamo
  const [selectedItem, setSelectedItem] = useState(null);
  const [loanForm, setLoanForm] = useState({
    cantidad: '1',
    canchaOActividad: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  const cargarInventario = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (filtroDeporte) params.append('deporte', filtroDeporte);
      if (soloDisponibles) params.append('disponible', 'true');
      const query = params.toString() ? `?${params.toString()}` : '';
      const data = await apiFetch(`/api/sports/items${query}`);
      setItems(Array.isArray(data) ? data : data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filtroDeporte, soloDisponibles]);

  useEffect(() => {
    apiFetch('/api/sports/items/sports')
      .then((data) => {
        const lista = Array.isArray(data) ? data : data.sports || [];
        setDeportes(lista);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    cargarInventario();
  }, [cargarInventario]);

  const deportesLista =
    deportes.length > 0
      ? deportes
      : [...new Set(items.map((i) => i.deporte).filter(Boolean))];

  const itemsFiltrados = items.filter((item) => {
    if (!busqueda.trim()) return true;
    const q = busqueda.toLowerCase();
    return (
      String(item.nombre || '').toLowerCase().includes(q) ||
      String(item.codigo || '').toLowerCase().includes(q) ||
      String(item.deporte || '').toLowerCase().includes(q)
    );
  });

  const handleSelect = (item) => {
    setSelectedItem(item);
    setLoanForm({ cantidad: '1', canchaOActividad: '' });
    setModalError('');
  };

  const cantidadSolicitada = Number(loanForm.cantidad);
  const excedeStock =
    !!selectedItem &&
    loanForm.cantidad.trim() !== '' &&
    !Number.isNaN(cantidadSolicitada) &&
    cantidadSolicitada > Number(selectedItem.disponibles || 0);

  const handleSubmit = async () => {
    setModalError('');
    const disponibles = Number(selectedItem?.disponibles || 0);

    if (
      !Number.isInteger(cantidadSolicitada) ||
      cantidadSolicitada < 1 ||
      cantidadSolicitada > disponibles
    ) {
      setModalError(`Solo hay ${disponibles} unidades disponibles.`);
      return;
    }

    if (!loanForm.canchaOActividad.trim()) {
      setModalError('Indica la cancha o actividad donde usarás el material.');
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch('/api/sports/loans', {
        method: 'POST',
        body: {
          itemId: selectedItem.id,
          cantidad: cantidadSolicitada,
          canchaOActividad: loanForm.canchaOActividad.trim(),
        },
      });
      Alert.alert('Préstamo registrado', 'Tu préstamo quedó activo.');
      setSelectedItem(null);
      cargarInventario();
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const renderItem = ({ item }) => {
    const disponibles = Number(item.disponibles || 0);
    const total = item.cantidadTotal ?? item.total;
    const stockText =
      total !== undefined && total !== null
        ? `${disponibles} de ${total} disponibles`
        : `${disponibles} disponibles`;
    const estadoLower = item.estadoFisico
      ? String(item.estadoFisico).toLowerCase()
      : 'bueno';

    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          <Text style={styles.sportCategory}>
            {String(item.deporte || 'DEPORTE').toUpperCase()}
          </Text>
          <Text style={styles.sportCode}>{item.codigo}</Text>
        </View>

        <Text style={styles.itemTitle}>{item.nombre}</Text>
        <Text style={styles.conditionText}>Estado físico: {estadoLower}</Text>

        <View style={styles.cardBottom}>
          <Text style={styles.stockLabel}>{stockText}</Text>
          {disponibles > 0 ? (
            <TouchableOpacity
              style={styles.btnSolicitar}
              onPress={() => handleSelect(item)}
            >
              <Text style={styles.btnSolicitarText}>Solicitar</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.btnSinStock}>
              <Text style={styles.btnSinStockText}>Sin stock</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  const estadoFormateado = selectedItem?.estadoFisico
    ? selectedItem.estadoFisico.charAt(0).toUpperCase() +
      selectedItem.estadoFisico.slice(1).toLowerCase()
    : 'Bueno';

  return (
    <View style={styles.container}>
      <FlatList
        data={loading ? [] : itemsFiltrados}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <Text style={styles.pageTitle}>Encuentra tu próximo juego.</Text>
            <Text style={styles.pageSubtitle}>
              Explora y solicita material deportivo de la UTR.
            </Text>

            <TextInput
              style={styles.searchInput}
              placeholder="Buscar por nombre o código..."
              placeholderTextColor="#9a98ab"
              value={busqueda}
              onChangeText={setBusqueda}
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chipsRow}
              contentContainerStyle={styles.chipsContent}
            >
              <TouchableOpacity
                style={[styles.chip, filtroDeporte === '' && styles.chipActive]}
                onPress={() => setFiltroDeporte('')}
              >
                <Text
                  style={[
                    styles.chipText,
                    filtroDeporte === '' && styles.chipTextActive,
                  ]}
                >
                  Todos
                </Text>
              </TouchableOpacity>

              {deportesLista.map((dep, idx) => {
                const active = filtroDeporte === dep;
                return (
                  <TouchableOpacity
                    key={`${dep}-${idx}`}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setFiltroDeporte(dep)}
                  >
                    <Text
                      style={[styles.chipText, active && styles.chipTextActive]}
                    >
                      {dep}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <TouchableOpacity
              style={[
                styles.availableBtn,
                soloDisponibles && styles.availableBtnActive,
              ]}
              onPress={() => setSoloDisponibles((prev) => !prev)}
            >
              <Text
                style={[
                  styles.availableBtnText,
                  soloDisponibles && styles.availableBtnTextActive,
                ]}
              >
                Solo disponibles
              </Text>
            </TouchableOpacity>

            <Text style={styles.metaCounter}>
              Material · {itemsFiltrados.length}{' '}
              {itemsFiltrados.length === 1 ? 'artículo' : 'artículos'}
            </Text>

            {error ? <Text style={styles.errorBox}>{error}</Text> : null}

            {loading ? (
              <ActivityIndicator
                size="large"
                color="#493db3"
                style={{ marginTop: 32 }}
              />
            ) : null}
          </View>
        }
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.emptyText}>
              No hay artículos con ese filtro.
            </Text>
          ) : null
        }
      />

      {/* Vista / Modal Solicitar Préstamo */}
      <Modal
        visible={!!selectedItem}
        animationType="slide"
        onRequestClose={() => setSelectedItem(null)}
      >
        <View style={styles.modalScreen}>
          <ScrollView
            contentContainerStyle={styles.modalScroll}
            keyboardShouldPersistTaps="handled"
          >
            <TouchableOpacity onPress={() => setSelectedItem(null)}>
              <Text style={styles.breadcrumb}>
                Inventario / Solicitar préstamo
              </Text>
            </TouchableOpacity>

            <Text style={styles.pageTitle}>Que empiece el juego.</Text>
            <Text style={styles.pageSubtitle}>
              Elige la cantidad y cuéntanos dónde lo utilizarás.
            </Text>

            <View style={styles.modalCard}>
              <Text style={styles.modalItemTitle}>{selectedItem?.nombre}</Text>
              <Text style={styles.modalSubmeta}>
                {selectedItem?.codigo} · {selectedItem?.deporte} · Estado:{' '}
                {estadoFormateado}
              </Text>

              <View style={styles.stockPill}>
                <Text style={styles.stockPillText}>
                  {selectedItem?.disponibles ?? 0} unidades disponibles
                </Text>
              </View>

              <Text style={styles.label}>Cantidad</Text>
              <TextInput
                style={[
                  styles.input,
                  (excedeStock || modalError) && styles.inputError,
                ]}
                keyboardType="numeric"
                value={loanForm.cantidad}
                onChangeText={(t) => {
                  setModalError('');
                  setLoanForm({ ...loanForm, cantidad: t });
                }}
              />

              {excedeStock ? (
                <Text style={styles.inlineError}>
                  Solo hay {selectedItem?.disponibles ?? 0} unidades disponibles.
                </Text>
              ) : (
                <Text style={styles.hint}>
                  Solicita entre 1 y {selectedItem?.disponibles ?? 1} unidades.
                </Text>
              )}

              {modalError && !excedeStock ? (
                <Text style={styles.inlineError}>{modalError}</Text>
              ) : null}

              <Text style={styles.label}>Cancha o actividad</Text>
              <TextInput
                style={styles.input}
                placeholder="Cancha 2 - Torneo"
                placeholderTextColor="#9a98ab"
                value={loanForm.canchaOActividad}
                onChangeText={(t) =>
                  setLoanForm({ ...loanForm, canchaOActividad: t })
                }
              />
              <Text style={styles.hint}>Indica dónde usarás el material.</Text>

              <TouchableOpacity
                style={[
                  styles.btnConfirmar,
                  (submitting || excedeStock) && styles.btnConfirmarDisabled,
                ]}
                onPress={handleSubmit}
                disabled={submitting || excedeStock}
              >
                {submitting ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.btnConfirmarText}>Confirmar préstamo</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.btnCancelar}
                onPress={() => setSelectedItem(null)}
                disabled={submitting}
              >
                <Text style={styles.btnCancelarText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f7fc',
  },
  listContent: {
    padding: 18,
    paddingBottom: 28,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#181824',
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  pageSubtitle: {
    fontSize: 14,
    color: '#6b6b7b',
    marginBottom: 16,
    lineHeight: 20,
  },
  searchInput: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e6e4f0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: '#181824',
    marginBottom: 12,
  },
  chipsRow: {
    marginBottom: 10,
  },
  chipsContent: {
    gap: 8,
    paddingRight: 8,
  },
  chip: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e6e4f0',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipActive: {
    backgroundColor: '#493db3',
    borderColor: '#493db3',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b6b7b',
  },
  chipTextActive: {
    color: '#ffffff',
  },
  availableBtn: {
    backgroundColor: '#efecfb',
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  availableBtnActive: {
    backgroundColor: '#493db3',
  },
  availableBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#493db3',
  },
  availableBtnTextActive: {
    color: '#ffffff',
  },
  metaCounter: {
    fontSize: 12,
    color: '#6b6b7b',
    marginBottom: 12,
    fontWeight: '500',
  },
  card: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e6e4f0',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sportCategory: {
    fontSize: 11,
    fontWeight: '700',
    color: '#493db3',
    letterSpacing: 0.7,
  },
  sportCode: {
    fontSize: 12,
    color: '#8e8ea0',
    fontWeight: '500',
  },
  itemTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#181824',
    marginBottom: 4,
  },
  conditionText: {
    fontSize: 13,
    color: '#6b6b7b',
    marginBottom: 16,
  },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stockLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#493db3',
  },
  btnSolicitar: {
    backgroundColor: '#493db3',
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 8,
  },
  btnSolicitarText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13,
  },
  btnSinStock: {
    backgroundColor: '#f2effb',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  btnSinStockText: {
    color: '#9a98ab',
    fontWeight: '600',
    fontSize: 13,
  },
  errorBox: {
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
    padding: 10,
    borderRadius: 10,
    marginBottom: 12,
    fontSize: 13,
  },
  emptyText: {
    textAlign: 'center',
    color: '#6b6b7b',
    marginTop: 28,
    fontSize: 14,
  },
  modalScreen: {
    flex: 1,
    backgroundColor: '#f8f7fc',
  },
  modalScroll: {
    padding: 20,
    paddingBottom: 36,
  },
  breadcrumb: {
    fontSize: 12,
    fontWeight: '600',
    color: '#493db3',
    marginBottom: 8,
  },
  modalCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e6e4f0',
    borderRadius: 18,
    padding: 18,
    marginTop: 6,
  },
  modalItemTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#181824',
    marginBottom: 4,
  },
  modalSubmeta: {
    fontSize: 12,
    color: '#6b6b7b',
    marginBottom: 14,
  },
  stockPill: {
    backgroundColor: '#efecfb',
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  stockPillText: {
    color: '#493db3',
    fontWeight: '700',
    fontSize: 13,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#181824',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e6e4f0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    backgroundColor: '#ffffff',
    color: '#181824',
    fontSize: 15,
  },
  inputError: {
    borderColor: '#dc2626',
  },
  hint: {
    fontSize: 12,
    color: '#8e8ea0',
    marginTop: 5,
    marginBottom: 14,
  },
  inlineError: {
    fontSize: 12,
    color: '#dc2626',
    fontWeight: '600',
    marginTop: 5,
    marginBottom: 14,
  },
  btnConfirmar: {
    backgroundColor: '#493db3',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 6,
  },
  btnConfirmarDisabled: {
    backgroundColor: '#c4bee8',
  },
  btnConfirmarText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
  btnCancelar: {
    backgroundColor: '#efecfb',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  btnCancelarText: {
    color: '#493db3',
    fontWeight: '700',
    fontSize: 14,
  },
});