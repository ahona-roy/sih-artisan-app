import 'package:flutter/material.dart';
import 'login_screen.dart';

/// Splash / onboarding screen.
/// Lets the user pick their role before signing in.
///
/// The role value passed forward is the exact string expected by the
/// Backend's /api/auth/signup contract: "artisan" | "buyer".
/// Do not change these string literals — they must match API_Contracts.md.
class SplashScreen extends StatelessWidget {
  const SplashScreen({super.key});

  static const String roleArtisan = 'artisan';
  static const String roleBuyer = 'buyer';

  void _selectRole(BuildContext context, String role) {
    Navigator.of(context).pushReplacement(
      MaterialPageRoute(
        builder: (_) => LoginScreen(role: role),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 32.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              // Logo
              Image.asset(
                'assets/images/logo.png',
                height: 140,
                errorBuilder: (context, error, stackTrace) {
                  // Fallback if logo asset isn't wired up yet.
                  return const Icon(
                    Icons.handshake_outlined,
                    size: 140,
                    color: Colors.deepOrange,
                  );
                },
              ),
              const SizedBox(height: 24),
              const Text(
                'Market Linkage',
                style: TextStyle(
                  fontSize: 28,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 8),
              const Text(
                'Connecting artisans to the right buyers',
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 14,
                  color: Colors.grey,
                ),
              ),
              const SizedBox(height: 56),

              // Artisan button
              SizedBox(
                width: double.infinity,
                height: 52,
                child: ElevatedButton(
                  onPressed: () => _selectRole(context, roleArtisan),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Colors.deepOrange,
                    foregroundColor: Colors.white,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                  child: const Text(
                    "I'm an Artisan",
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
                  ),
                ),
              ),
              const SizedBox(height: 16),

              // Buyer button
              SizedBox(
                width: double.infinity,
                height: 52,
                child: OutlinedButton(
                  onPressed: () => _selectRole(context, roleBuyer),
                  style: OutlinedButton.styleFrom(
                    foregroundColor: Colors.deepOrange,
                    side: const BorderSide(color: Colors.deepOrange, width: 1.5),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                  child: const Text(
                    "I'm a Buyer",
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}