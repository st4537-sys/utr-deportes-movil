import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { apiFetch } from '../services/api';

export default function MisPrestamosScreen() {
  const [loans, setLoans] = useState([]);
  const [tabFiltro, setTabFiltro] = useState('TODOS'); // 'TODOS' | 'ACTIVOS' | 'HISTORIAL'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const cargarPrestamos = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/api/sports/loans');
      setLoans(Array.isArray(data) ? data : data.loans || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      cargarPrestamos();
    }, [])
  );

  const activosList = loans.filter((l) => l.estatus === 'ACTIVO');
  const historialList = loans.filter((l) => l.estatus !== 'ACTIVO');
  const unidadesActivas = activosList.reduce(
    (acc, l) => acc + Number(l.cantidad || 0),
    0
  );

  const prestamosFiltrados = loans.filter((l) => {
    if (tabFiltro === 'ACTIVOS') return l.estatus === 'ACTIVO';
    if (tabFiltro === 'HISTORIAL') return l.estatus !== 'ACTIVO';
    return true;
  });

  const pad2 = (n) => String(n).padStart(2, '0');

  const formatearFecha = (fechaIso) => {
    if (!fechaIso) return '';
    try {
      return new Date(fechaIso).toLocaleString('es-MX', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return String(fechaIso);
    }
  };

  const renderLoan = ({ item }) => {
    const folioRaw = item.loanId ?? item.id ?? '';
    const folioTexto = folioRaw
      ? `#${String(folioRaw).padStart(4, '0')}`
      : '';
    const esActivo = item.estatus === 'ACTIVO';
    const cantidadNum = Number(item.cantidad || 0);
    const unidadLabel = cantidadNum === 1 ? 'unidad' : 'unidades';
    const fechaTexto = formatearFecha(item.horaSalida);

    return (
      <View style={styles.loanCard}>
        <View style={styles.loanTopRow}>
          <Text style={styles.folio}>{folioTexto}</Text>
          <Text
            style={[
              styles.statusText,
              esActivo ? styles.statusActive : styles.statusDone,
            ]}
          >
            {item.estatus}
          </Text>
        </View>

        <Text style={styles.loanTitle}>{item.item}</Text>

        <Text style={styles.loanMeta}>
          {cantidadNum} {unidadLabel}
          {fechaTexto ? ` · ${fechaTexto}` : ''}
        </Text>

        <Text style={styles.loanActivity}>
          {item.canchaOActividad || 'Cancha universitaria'}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={loading ? [] : prestamosFiltrados}
        keyExtractor={(item, idx) => String(item.loanId ?? item.id ?? idx)}
        renderItem={renderLoan}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <Text style={styles.pageTitle}>Mis préstamos</Text>
            <Text style={styles.pageSubtitle}>
              Tu actividad deportiva, en un solo lugar.
            </Text>

            <View style={styles.summaryCard}>
              <View style={styles.summaryCol}>
                <Text style={styles.summaryNumber}>
                  {pad2(activosList.length)}
                </Text>
                <Text style={styles.summaryLabel}>Activos</Text>
              </View>
              <View style={styles.summaryCol}>
                <Text style={styles.summaryNumber}>
                  {pad2(unidadesActivas)}
                </Text>
                <Text style={styles.summaryLabel}>Unidades</Text>
              </View>
            </View>

            <View style={styles.filterTabsRow}>
              <TouchableOpacity
                style={styles.filterTab}
                onPress={() => setTabFiltro('TODOS')}
              >
                <Text
                  style={[
                    styles.filterTabText,
                    tabFiltro === 'TODOS' && styles.filterTabTextActive,
                  ]}
                >
                  Todos ({loans.length})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.filterTab}
                onPress={() => setTabFiltro('ACTIVOS')}
              >
                <Text
                  style={[
                    styles.filterTabText,
                    tabFiltro === 'ACTIVOS' && styles.filterTabTextActive,
                  ]}
                >
                  Activos ({activosList.length})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.filterTab}
                onPress={() => setTabFiltro('HISTORIAL')}
              >
                <Text
                  style={[
                    styles.filterTabText,
                    tabFiltro === 'HISTORIAL' && styles.filterTabTextActive,
                  ]}
                >
                  Historial ({historialList.length})
                </Text>
              </TouchableOpacity>
            </View>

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
        ListFooterComponent={
          !loading && loans.length > 0 ? (
            <Text style={styles.footerNote}>
              Devuelve el material en coordinación deportiva.
            </Text>
          ) : null
        }
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.emptyText}>
              Aún no tienes préstamos registrados.
            </Text>
          ) : null
        }
      />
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
  summaryCard: {
    backgroundColor: '#fff4e4',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  summaryCol: {
    alignItems: 'center',
  },
  summaryNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: '#493db3',
    marginBottom: 2,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5c5875',
  },
  filterTabsRow: {
    flexDirection: 'row',
    gap: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#e6e4f0',
    paddingBottom: 10,
    marginBottom: 14,
  },
  filterTab: {
    paddingVertical: 2,
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b6b7b',
  },
  filterTabTextActive: {
    color: '#493db3',
    fontWeight: '700',
  },
  loanCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e6e4f0',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  loanTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  folio: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8e8ea0',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  statusActive: {
    color: '#493db3',
  },
  statusDone: {
    color: '#8e8ea0',
  },
  loanTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#181824',
    marginBottom: 4,
  },
  loanMeta: {
    fontSize: 12,
    color: '#6b6b7b',
    marginBottom: 8,
  },
  loanActivity: {
    fontSize: 13,
    color: '#181824',
    fontWeight: '500',
  },
  footerNote: {
    fontSize: 12,
    color: '#8e8ea0',
    marginTop: 8,
    textAlign: 'center',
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
});