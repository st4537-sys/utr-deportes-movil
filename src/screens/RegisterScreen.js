import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import CanchaHeader from '../components/CanchaHeader';
import { useAuth } from '../context/AuthContext';

const HERO_SPORTS_IMG =
  'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=80';

export default function RegisterScreen({ navigation }) {
  const [form, setForm] = useState({
    nombre: '',
    matricula: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleChange = (field, value) => {
    setForm({ ...form, [field]: value });
  };

  const handleSubmit = async () => {
    setError('');
    if (
      !form.nombre.trim() ||
      !form.matricula.trim() ||
      !form.email.trim() ||
      !form.password ||
      !form.confirmPassword
    ) {
      setError('Completa todos los campos del formulario.');
      return;
    }

    if (form.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      await register({
        nombre: form.nombre.trim(),
        matricula: form.matricula.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      Alert.alert(
        'Registro exitoso',
        'Tu cuenta ha sido creada. Inicia sesión.',
        [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <CanchaHeader rightText="UTR · Deportes" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.heroCard}>
          <Image
            source={{ uri: HERO_SPORTS_IMG }}
            style={styles.heroImage}
            resizeMode="cover"
          />
        </View>

        <Text style={styles.title}>Crea tu cuenta</Text>
        <Text style={styles.subtitle}>
          Regístrate con tus datos universitarios.
        </Text>

        {error ? <Text style={styles.errorBox}>{error}</Text> : null}

        <Text style={styles.label}>Nombre completo</Text>
        <TextInput
          style={styles.input}
          placeholder="Carlos Ruiz Martínez"
          placeholderTextColor="#9a98ab"
          value={form.nombre}
          onChangeText={(t) => handleChange('nombre', t)}
        />

        <Text style={styles.label}>Matrícula</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. 20260001"
          placeholderTextColor="#9a98ab"
          value={form.matricula}
          onChangeText={(t) => handleChange('matricula', t)}
        />

        <Text style={styles.label}>Correo electrónico</Text>
        <TextInput
          style={styles.input}
          placeholder="nombre@utr.edu.mx"
          placeholderTextColor="#9a98ab"
          autoCapitalize="none"
          keyboardType="email-address"
          value={form.email}
          onChangeText={(t) => handleChange('email', t)}
        />

        <Text style={styles.label}>Contraseña</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••••"
          placeholderTextColor="#9a98ab"
          secureTextEntry
          value={form.password}
          onChangeText={(t) => handleChange('password', t)}
        />

        <Text style={styles.label}>Confirmar contraseña</Text>
        <TextInput
          style={styles.input}
          placeholder="Repite tu contraseña"
          placeholderTextColor="#9a98ab"
          secureTextEntry
          value={form.confirmPassword}
          onChangeText={(t) => handleChange('confirmPassword', t)}
        />
        <Text style={styles.hint}>
          Usa al menos 8 caracteres. Tu cuenta será de estudiante.
        </Text>

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.buttonText}>Crear cuenta</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('Login')}
          style={styles.linkBtn}
        >
          <Text style={styles.linkText}>
            ¿Ya tienes cuenta? <Text style={styles.linkBold}>Inicia sesión</Text>
          </Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>Universidad Tecnológica El Retoño</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f7fc',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  heroCard: {
    backgroundColor: '#ebe6fa',
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e0d9f6',
  },
  heroImage: {
    width: '100%',
    height: 140,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#181824',
    letterSpacing: -0.4,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b6b7b',
    marginBottom: 20,
    lineHeight: 20,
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
    paddingVertical: 12,
    marginBottom: 14,
    backgroundColor: '#ffffff',
    color: '#181824',
    fontSize: 15,
  },
  hint: {
    fontSize: 12,
    color: '#6b6b7b',
    marginTop: -6,
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#493db3',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 2,
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
  errorBox: {
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
    padding: 12,
    borderRadius: 10,
    marginBottom: 14,
    fontSize: 13,
    fontWeight: '500',
  },
  linkBtn: {
    marginTop: 18,
    alignItems: 'center',
  },
  linkText: {
    color: '#6b6b7b',
    fontSize: 13,
  },
  linkBold: {
    color: '#493db3',
    fontWeight: '700',
  },
  footerText: {
    textAlign: 'center',
    color: '#8e8ea0',
    fontSize: 11,
    marginTop: 24,
  },
});