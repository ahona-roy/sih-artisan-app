import 'dart:convert';
import 'package:http/http.dart' as http;
import 'app_config.dart';
import 'cv_service.dart' show ServiceException;

/// One language's title + description, from
/// POST /api/nlp/generate-catalog — API_Contracts.md section 2.
class CatalogText {
  final String title;
  final String description;

  CatalogText({required this.title, required this.description});

  factory CatalogText.fromJson(Map<String, dynamic> json) {
    return CatalogText(
      title: json['title'] as String,
      description: json['description'] as String,
    );
  }
}

class CatalogGenerationResult {
  final Map<String, CatalogText> byLanguage; // key: "en", "hi", ...
  final List<String> tags;

  CatalogGenerationResult({required this.byLanguage, required this.tags});

  factory CatalogGenerationResult.fromJson(Map<String, dynamic> json) {
    final Map<String, CatalogText> byLanguage = {};
    for (final key in json.keys) {
      if (key == 'tags') continue;
      byLanguage[key] = CatalogText.fromJson(json[key] as Map<String, dynamic>);
    }
    return CatalogGenerationResult(
      byLanguage: byLanguage,
      tags: List<String>.from(json['tags'] as List),
    );
  }
}

class NlpService {
  /// Calls POST /api/nlp/generate-catalog with
  /// { category, material, colors, style, languages }.
  static Future<CatalogGenerationResult> generateCatalog({
    required String category,
    required String material,
    required List<String> colors,
    required String style,
    List<String> languages = const ['en', 'hi'],
  }) async {
    final uri =
        Uri.parse('${ApiConfig.nlpServiceBaseUrl}/api/nlp/generate-catalog');

    final http.Response response = await http.post(
      uri,
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'category': category,
        'material': material,
        'colors': colors,
        'style': style,
        'languages': languages,
      }),
    );

    final Map<String, dynamic> body =
        jsonDecode(response.body) as Map<String, dynamic>;

    if (response.statusCode != 200 || body['error'] == true) {
      throw ServiceException(
        (body['message'] as String?) ?? 'Could not generate catalog text.',
      );
    }

    return CatalogGenerationResult.fromJson(body);
  }
}