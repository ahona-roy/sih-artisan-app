import 'dart:convert';
import 'package:http/http.dart' as http;
import 'app_config.dart';
import 'cv_service.dart' show ServiceException;

/// Result of POST /api/market/suggest-price — API_Contracts.md section 5.
class PriceSuggestionResult {
  final int minPrice;
  final int maxPrice;
  final int suggestedPrice;
  final String reasoning;

  PriceSuggestionResult({
    required this.minPrice,
    required this.maxPrice,
    required this.suggestedPrice,
    required this.reasoning,
  });

  factory PriceSuggestionResult.fromJson(Map<String, dynamic> json) {
    final range = json['suggested_price_range'] as Map<String, dynamic>;
    return PriceSuggestionResult(
      minPrice: range['min'] as int,
      maxPrice: range['max'] as int,
      suggestedPrice: json['suggested_price'] as int,
      reasoning: json['reasoning'] as String,
    );
  }
}

class MarketService {
  /// Calls POST /api/market/suggest-price with
  /// { category, material, size, location }.
  static Future<PriceSuggestionResult> suggestPrice({
    required String category,
    required String material,
    required String size,
    required String location,
  }) async {
    final uri =
        Uri.parse('${ApiConfig.marketServiceBaseUrl}/api/market/suggest-price');

    final http.Response response = await http.post(
      uri,
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'category': category,
        'material': material,
        'size': size,
        'location': location,
      }),
    );

    final Map<String, dynamic> body =
        jsonDecode(response.body) as Map<String, dynamic>;

    if (response.statusCode != 200 || body['error'] == true) {
      throw ServiceException(
        (body['message'] as String?) ?? 'Could not suggest a price.',
      );
    }

    return PriceSuggestionResult.fromJson(body);
  }
}