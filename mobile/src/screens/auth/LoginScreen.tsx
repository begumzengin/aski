import React, { useState } from 'react';
import {
    View,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert
} from 'react-native';
import { TextInput, Button, Text, useTheme } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../../api/auth';
import { useAuthStore } from '../../store/authStore';

const LoginScreen = ({ navigation }: any) => {
    const { t } = useTranslation();
    const theme = useTheme();
    const setAuth = useAuthStore((state) => state.setAuth);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [emailError, setEmailError] = useState('');

    // Email validation regex
    const isValidEmail = (email: string) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    // Validate email on change
    const handleEmailChange = (value: string) => {
        setEmail(value);
        if (value && !isValidEmail(value)) {
            setEmailError(t('auth.invalidEmail'));
        } else {
            setEmailError('');
        }
    };

    // Check if form is valid
    const isFormValid = email && password && isValidEmail(email);

    const loginMutation = useMutation({
        mutationFn: authApi.login,
        onSuccess: async (data) => {
            await setAuth(data.token, data.user);
        },
        onError: (error: any) => {
            Alert.alert(
                t('common.error'),
                error.response?.data?.error || t('auth.loginError')
            );
        }
    });

    const handleLogin = () => {
        if (!email || !password) {
            Alert.alert(t('common.error'), 'Please fill in all fields');
            return;
        }
        if (!isValidEmail(email)) {
            Alert.alert(t('common.error'), t('auth.invalidEmail'));
            return;
        }
        loginMutation.mutate({ email, password });
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.content}>
                    <Text variant="displaySmall" style={styles.title}>
                        askı
                    </Text>
                    <Text variant="titleMedium" style={styles.subtitle}>
                        {t('auth.login')}
                    </Text>

                    <TextInput
                        label={t('auth.email')}
                        value={email}
                        onChangeText={handleEmailChange}
                        mode="outlined"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        style={styles.input}
                        error={!!emailError}
                    />
                    {emailError ? (
                        <Text style={styles.errorText}>{emailError}</Text>
                    ) : null}

                    <TextInput
                        label={t('auth.password')}
                        value={password}
                        onChangeText={setPassword}
                        mode="outlined"
                        secureTextEntry
                        style={styles.input}
                    />

                    <Button
                        mode="contained"
                        onPress={handleLogin}
                        loading={loginMutation.isPending}
                        disabled={loginMutation.isPending || !isFormValid}
                        style={styles.button}
                    >
                        {t('auth.loginButton')}
                    </Button>

                    <Button
                        mode="text"
                        onPress={() => navigation.navigate('Register')}
                        style={styles.linkButton}
                    >
                        {t('auth.dontHaveAccount')} {t('auth.register')}
                    </Button>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff'
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center'
    },
    content: {
        padding: 20
    },
    title: {
        textAlign: 'center',
        marginBottom: 10,
        fontWeight: 'bold'
    },
    subtitle: {
        textAlign: 'center',
        marginBottom: 30
    },
    input: {
        marginBottom: 15
    },
    errorText: {
        color: '#d32f2f',
        fontSize: 12,
        marginTop: -10,
        marginBottom: 10,
        marginLeft: 12
    },
    button: {
        marginTop: 10,
        paddingVertical: 6
    },
    linkButton: {
        marginTop: 15
    }
});

export default LoginScreen;
