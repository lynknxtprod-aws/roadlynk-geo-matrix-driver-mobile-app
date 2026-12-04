import React, { Component, ErrorInfo, ReactNode } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

import { styles } from '../styles/ErrorBoundary';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * Catches render errors anywhere below it and shows a recovery screen
 * instead of a blank app. Uses plain <Text> so it still works if fonts failed.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null, errorInfo: null };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });
    console.error('[ROADLYNK] Error boundary caught:', error.message, error.stack, errorInfo.componentStack);
  }

  handleRestart = () => {
    this.setState({ error: null, errorInfo: null });
  };

  render() {
    const { error, errorInfo } = this.state;
    if (!error) return this.props.children;

    return (
      <View style={styles.container}>
        <Text style={styles.title}>Something went wrong</Text>
        <Text style={styles.subtitle}>We hit an unexpected error. Please try again.</Text>
        <TouchableOpacity style={styles.button} onPress={this.handleRestart}>
          <Text style={styles.buttonText}>Try Again</Text>
        </TouchableOpacity>
        {__DEV__ && (
          <ScrollView style={styles.errorBox}>
            <Text style={styles.errorText}>
              {error.message}
              {'\n\n'}
              {error.stack}
              {errorInfo ? `\n\nComponent Stack:${errorInfo.componentStack}` : ''}
            </Text>
          </ScrollView>
        )}
      </View>
    );
  }
}
