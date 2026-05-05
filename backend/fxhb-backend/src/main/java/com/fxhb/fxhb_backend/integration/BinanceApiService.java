package com.fxhb.fxhb_backend.integration;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fxhb.fxhb_backend.integration.dto.BinanceTradeRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class BinanceApiService {
    private final HttpClient httpClient = HttpClient.newHttpClient();
    private final ObjectMapper objectMapper;
    private final String baseUrl;

    public BinanceApiService(
            ObjectMapper objectMapper,
            @Value("${app.binance.base-url:https://api.binance.com}") String baseUrl
    ) {
        this.objectMapper = objectMapper;
        this.baseUrl = baseUrl;
    }

    public JsonNode fetchAccount(String apiKey, String apiSecret) {
        try {
            Map<String, String> params = new LinkedHashMap<>();
            params.put("omitZeroBalances", "true");
            return signedRequest("/api/v3/account", "GET", apiKey, apiSecret, params);
        } catch (IllegalArgumentException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new IllegalStateException("Could not read Binance account data.", exception);
        }
    }

    public JsonNode fetchTickerPrice(String symbol) {
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(baseUrl + "/api/v3/ticker/price?symbol=" + urlEncode(symbol)))
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new IllegalArgumentException(parseErrorMessage(response.body()));
            }

            return objectMapper.readTree(response.body());
        } catch (IOException | InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Could not reach Binance market data.", exception);
        } catch (IllegalArgumentException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new IllegalStateException("Could not read Binance ticker data.", exception);
        }
    }

    public JsonNode fetch24HourTicker(String symbol) {
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(baseUrl + "/api/v3/ticker/24hr?symbol=" + urlEncode(symbol)))
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new IllegalArgumentException(parseErrorMessage(response.body()));
            }

            return objectMapper.readTree(response.body());
        } catch (IOException exception) {
            throw new IllegalStateException("Could not read Binance 24 hour ticker data.", exception);
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Could not reach Binance market data.", exception);
        } catch (IllegalArgumentException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new IllegalStateException("Could not read Binance 24 hour ticker data.", exception);
        }
    }

    public JsonNode fetchRecentTrades(String symbol, int limit) {
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(
                            baseUrl + "/api/v3/trades?symbol=" + urlEncode(symbol) + "&limit=" + Math.max(1, Math.min(limit, 50))
                    ))
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new IllegalArgumentException(parseErrorMessage(response.body()));
            }

            return objectMapper.readTree(response.body());
        } catch (IOException exception) {
            throw new IllegalStateException("Could not read Binance recent trades.", exception);
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Could not reach Binance market data.", exception);
        } catch (IllegalArgumentException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new IllegalStateException("Could not read Binance recent trades.", exception);
        }
    }

    public JsonNode placeOrder(String apiKey, String apiSecret, BinanceTradeRequest request) {
        try {
            Map<String, String> params = new LinkedHashMap<>();
            params.put("symbol", upper(request.symbol()));
            params.put("side", upper(request.side()));
            params.put("type", upper(request.type()));
            if (StringUtils.hasText(request.quantity())) {
                params.put("quantity", request.quantity().trim());
            }
            if (StringUtils.hasText(request.quoteOrderQty())) {
                params.put("quoteOrderQty", request.quoteOrderQty().trim());
            }
            if (StringUtils.hasText(request.price())) {
                params.put("price", request.price().trim());
            }
            if (StringUtils.hasText(request.timeInForce())) {
                params.put("timeInForce", upper(request.timeInForce()));
            }
            params.put("newOrderRespType", "FULL");

            return signedRequest(
                    request.testMode() ? "/api/v3/order/test" : "/api/v3/order",
                    "POST",
                    apiKey,
                    apiSecret,
                    params
            );
        } catch (IllegalArgumentException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new IllegalStateException("Could not place Binance order.", exception);
        }
    }

    private String sign(String payload, String secret) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        byte[] bytes = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
        StringBuilder builder = new StringBuilder(bytes.length * 2);
        for (byte current : bytes) {
            builder.append(String.format("%02x", current));
        }
        return builder.toString();
    }

    private String parseErrorMessage(String body) {
        try {
            JsonNode node = objectMapper.readTree(body);
            if (node.hasNonNull("msg")) {
                return "Binance rejected the request: " + node.get("msg").asText();
            }
        } catch (Exception ignored) {
        }
        return "Binance rejected the request.";
    }

    private String urlEncode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    private JsonNode signedRequest(String path, String method, String apiKey, String apiSecret, Map<String, String> params)
            throws Exception {
        params.put("recvWindow", "5000");
        params.put("timestamp", String.valueOf(System.currentTimeMillis()));
        String payload = buildQueryString(params);
        String signature = sign(payload, apiSecret);
        String query = payload + "&signature=" + urlEncode(signature);

        HttpRequest.Builder builder = HttpRequest.newBuilder()
                .uri(URI.create(baseUrl + path + (("GET".equals(method) || "DELETE".equals(method)) ? "?" + query : "")))
                .header("X-MBX-APIKEY", apiKey);

        if ("POST".equals(method)) {
            builder.POST(HttpRequest.BodyPublishers.ofString(query))
                    .header("Content-Type", "application/x-www-form-urlencoded");
        } else if ("DELETE".equals(method)) {
            builder.DELETE();
        } else {
            builder.GET();
        }

        HttpResponse<String> response = httpClient.send(builder.build(), HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new IllegalArgumentException(parseErrorMessage(response.body()));
        }

        String body = response.body();
        return StringUtils.hasText(body) ? objectMapper.readTree(body) : objectMapper.createObjectNode();
    }

    private String buildQueryString(Map<String, String> params) {
        return params.entrySet().stream()
                .filter(entry -> StringUtils.hasText(entry.getValue()))
                .map(entry -> urlEncode(entry.getKey()) + "=" + urlEncode(entry.getValue()))
                .collect(Collectors.joining("&"));
    }

    private String upper(String value) {
        return value == null ? "" : value.trim().toUpperCase();
    }
}
