import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import 'app_config.dart';

/// Thin wrapper around the Backend's /api/auth/login endpoint,
/// following API_Contracts.md section 4 exactly:
///
/// POST /api/auth/login
/// Request:  { "phone": "...", "otp": "..." }
/// Response: { "token": "...", "user_id": "..." }
/// Error:    { "error": true, "message": "..." }
class AuthService {
  static const _tokenKey = 'auth_token';
  static const _userIdKey = 'user_id';
  static const _roleKey = 'role';

  /// Calls POST /api/auth/login. Throws [AuthException] on failure.
  /// Returns the user_id on success, and persists token + user_id
  /// (+ role, kept locally for convenience — not part of the contract).
  static Future<String> login({
    required String phone,
    required String otp,
    required String role,
  }) async {
    final uri = Uri.parse('${ApiConfig.backendBaseUrl}/api/auth/login');

    late final http.Response response;
    try {
      response = await http.post(
        uri,
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'phone': phone,
          'otp': otp,
        }),
      );
    } catch (e) {
      throw AuthException('Could not reach the server. Check your connection.');
    }

    final Map<String, dynamic> body =
        jsonDecode(response.body) as Map<String, dynamic>;

    if (response.statusCode != 200 || body['error'] == true) {
      throw AuthException(
        (body['message'] as String?) ?? 'Login failed. Please try again.',
      );
    }

    final String token = body['token'] as String;
    final String userId = body['user_id'] as String;

    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_tokenKey, token);
    await prefs.setString(_userIdKey, userId);
    await prefs.setString(_roleKey, role);

    return userId;
  }

  static Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_tokenKey);
  }

  static Future<String?> getUserId() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_userIdKey);
  }

  static Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_tokenKey);
    await prefs.remove(_userIdKey);
    await prefs.remove(_roleKey);
  }
}

class AuthException implements Exception {
  final String message;
  AuthException(this.message);

  @override
  String toString() => message;
}