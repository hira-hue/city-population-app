import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  SectionList,
  StyleSheet,
  TextInput,
} from "react-native";

import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase";

export default function HomeScreen() {
  const [data, setData] = useState<any[]>([]);
  const [minPop, setMinPop] = useState("1000");
  const [maxPop, setMaxPop] = useState("5000");

  useEffect(() => {
    fetchCities();
  }, []);

  // 🔹 Fetch data from Firestore
  const fetchCities = async () => {
    if (!db) return;

    const snapshot = await getDocs(collection(db, "cities"));
    const cities = snapshot.docs.map((doc) => doc.data());
    setData(groupByProvince(cities));
  };

  // 🔹 Group cities by province
  const groupByProvince = (cities: any[]) => {
    const grouped: any = {};

    cities.forEach((city) => {
      if (!grouped[city.province]) {
        grouped[city.province] = [];
      }
      grouped[city.province].push(city);
    });

    return Object.keys(grouped).map((province) => ({
      title: province,
      data: grouped[province],
    }));
  };

  // 🔹 Population status
  const getPopulationStatus = (population: number) => {
    if (population > 4000)
      return { label: "Highly Populated 🔴", color: "#dc2626" };
    if (population >= 2000)
      return { label: "Moderately Populated 🟡", color: "#d97706" };
    return { label: "Low Populated 🟢", color: "#16a34a" };
  };

  // 🔹 Province summary
  const getProvinceSummary = (cities: any[]) => {
    const totalCities = cities.length;
    const totalPopulation = cities.reduce(
      (sum, city) => sum + city.population,
      0
    );
    const averagePopulation =
      totalCities > 0 ? Math.round(totalPopulation / totalCities) : 0;

    return { totalCities, averagePopulation };
  };

  // 🔹 Filter data
  const filteredData = data
    .map((section) => ({
      ...section,
      data: section.data.filter(
        (city: any) =>
          city.population >= Number(minPop) &&
          city.population <= Number(maxPop)
      ),
    }))
    .filter((section) => section.data.length > 0);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerCard}>
        <Text style={styles.mainHeader}>City Population App</Text>
        <Text style={styles.subHeader}>
          Province-wise population analysis
        </Text>
      </View>

      {/* Filter */}
      <View style={styles.filterCard}>
        <Text style={styles.filterHeading}>Filter by Population</Text>

        <TextInput
          style={styles.input}
          placeholder="Min Population"
          keyboardType="numeric"
          value={minPop}
          onChangeText={setMinPop}
        />

        <TextInput
          style={styles.input}
          placeholder="Max Population"
          keyboardType="numeric"
          value={maxPop}
          onChangeText={setMaxPop}
        />
      </View>

      {/* Province & City List */}
      <SectionList
        sections={filteredData}
        keyExtractor={(item, index) => item.name + index}
        renderSectionHeader={({ section }) => {
          const summary = getProvinceSummary(section.data);
          return (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Text style={styles.sectionInfo}>
                Total Cities: {summary.totalCities} | Avg Population:{" "}
                {summary.averagePopulation}
              </Text>
            </View>
          );
        }}
        renderItem={({ item }: any) => {
          const status = getPopulationStatus(item.population);
          return (
            <View style={styles.itemCard}>
              <Text style={styles.cityName}>{item.name}</Text>
              <Text>Population: {item.population}</Text>
              <Text style={{ color: status.color, fontWeight: "600" }}>
                Status: {status.label}
              </Text>
            </View>
          );
        }}
      />
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: "#f9fafb",
  },

  headerCard: {
    backgroundColor: "#4f46e5",
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
  },
  mainHeader: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    color: "white",
  },
  subHeader: {
    textAlign: "center",
    color: "#e0e7ff",
    marginTop: 4,
  },

  filterCard: {
    backgroundColor: "white",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  filterHeading: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 6,
    padding: 8,
    marginVertical: 5,
  },

  // 🔹 Province clearly visible
  sectionHeader: {
    backgroundColor: "#e0e7ff",
    padding: 12,
    borderRadius: 10,
    marginTop: 14,
    borderLeftWidth: 5,
    borderLeftColor: "#4f46e5",
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#1e3a8a",
  },
  sectionInfo: {
    fontSize: 13,
    color: "#374151",
  },

  // 🔹 Cities indented under province
  itemCard: {
    backgroundColor: "white",
    padding: 12,
    borderRadius: 8,
    marginVertical: 6,
    marginLeft: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  cityName: {
    fontSize: 16,
    fontWeight: "bold",
  },
});
