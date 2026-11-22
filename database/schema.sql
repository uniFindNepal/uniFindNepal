-- MySQL dump 10.13  Distrib 26.10.0, for macos15 (arm64)
--
-- Host: 127.0.0.1    Database: university_major_db
-- ------------------------------------------------------
-- Server version	26.10.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
SET @MYSQLDUMP_TEMP_LOG_BIN = @@SESSION.SQL_LOG_BIN;
SET @@SESSION.SQL_LOG_BIN= 0;

--
-- GTID state at the beginning of the backup 
--

SET @@GLOBAL.GTID_PURGED=/*!80000 '+'*/ 'b0e02ece-d6d4-11f1-8dea-74b632d9acd0:1-224';

--
-- Table structure for table `CAMPUS`
--

DROP TABLE IF EXISTS `CAMPUS`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `CAMPUS` (
  `Campus_ID` varchar(5) NOT NULL,
  `Campus_Name` varchar(150) NOT NULL,
  `Campus_Location` varchar(150) NOT NULL,
  `University_ID` varchar(5) NOT NULL,
  `Province_ID` varchar(5) NOT NULL,
  PRIMARY KEY (`Campus_ID`),
  KEY `fk_campus_university` (`University_ID`),
  KEY `fk_campus_province` (`Province_ID`),
  CONSTRAINT `fk_campus_province` FOREIGN KEY (`Province_ID`) REFERENCES `PROVINCE` (`Province_ID`),
  CONSTRAINT `fk_campus_university` FOREIGN KEY (`University_ID`) REFERENCES `UNIVERSITY` (`University_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `CAMPUS_FACULTY`
--

DROP TABLE IF EXISTS `CAMPUS_FACULTY`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `CAMPUS_FACULTY` (
  `Campus_ID` varchar(5) NOT NULL,
  `Faculty_ID` varchar(5) NOT NULL,
  PRIMARY KEY (`Campus_ID`,`Faculty_ID`),
  KEY `fk_campus_faculty_faculty` (`Faculty_ID`),
  CONSTRAINT `fk_campus_faculty_campus` FOREIGN KEY (`Campus_ID`) REFERENCES `CAMPUS` (`Campus_ID`),
  CONSTRAINT `fk_campus_faculty_faculty` FOREIGN KEY (`Faculty_ID`) REFERENCES `FACULTY` (`Faculty_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `FACULTY`
--

DROP TABLE IF EXISTS `FACULTY`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `FACULTY` (
  `Faculty_ID` varchar(5) NOT NULL,
  `Faculty_Name` varchar(150) NOT NULL,
  `Duration` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`Faculty_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `FACULTY_COURSE`
--

DROP TABLE IF EXISTS `FACULTY_COURSE`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `FACULTY_COURSE` (
  `Faculty_ID` varchar(5) NOT NULL,
  `Course_ID` varchar(10) NOT NULL,
  `Course_Name` varchar(150) NOT NULL,
  PRIMARY KEY (`Faculty_ID`,`Course_ID`),
  CONSTRAINT `fk_faculty_course_faculty` FOREIGN KEY (`Faculty_ID`) REFERENCES `FACULTY` (`Faculty_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `FACULTY_DEGREE_LEVEL`
--

DROP TABLE IF EXISTS `FACULTY_DEGREE_LEVEL`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `FACULTY_DEGREE_LEVEL` (
  `Faculty_ID` varchar(5) NOT NULL,
  `Degree_Level` varchar(50) NOT NULL,
  `Duration` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`Faculty_ID`,`Degree_Level`),
  CONSTRAINT `fk_faculty_degree_level` FOREIGN KEY (`Faculty_ID`) REFERENCES `FACULTY` (`Faculty_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `FEDERAL_UNIVERSITY`
--

DROP TABLE IF EXISTS `FEDERAL_UNIVERSITY`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `FEDERAL_UNIVERSITY` (
  `University_ID` varchar(5) NOT NULL,
  PRIMARY KEY (`University_ID`),
  CONSTRAINT `fk_federal_university` FOREIGN KEY (`University_ID`) REFERENCES `UNIVERSITY` (`University_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `PROVINCE`
--

DROP TABLE IF EXISTS `PROVINCE`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `PROVINCE` (
  `Province_ID` varchar(5) NOT NULL,
  `Province_Name` varchar(50) NOT NULL,
  PRIMARY KEY (`Province_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `PROVINCIAL_UNIVERSITY`
--

DROP TABLE IF EXISTS `PROVINCIAL_UNIVERSITY`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `PROVINCIAL_UNIVERSITY` (
  `University_ID` varchar(5) NOT NULL,
  PRIMARY KEY (`University_ID`),
  CONSTRAINT `fk_provincial_university` FOREIGN KEY (`University_ID`) REFERENCES `UNIVERSITY` (`University_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `UNIVERSITY`
--

DROP TABLE IF EXISTS `UNIVERSITY`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `UNIVERSITY` (
  `University_ID` varchar(5) NOT NULL,
  `University_Name` varchar(150) NOT NULL,
  `Headquarters_Location` varchar(150) NOT NULL,
  `Province_ID` varchar(5) NOT NULL,
  PRIMARY KEY (`University_ID`),
  KEY `fk_university_province` (`Province_ID`),
  CONSTRAINT `fk_university_province` FOREIGN KEY (`Province_ID`) REFERENCES `PROVINCE` (`Province_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `UNIVERSITY_CONTACT_EMAIL`
--

DROP TABLE IF EXISTS `UNIVERSITY_CONTACT_EMAIL`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `UNIVERSITY_CONTACT_EMAIL` (
  `University_ID` varchar(5) NOT NULL,
  `Contact_Email` varchar(150) NOT NULL,
  PRIMARY KEY (`University_ID`,`Contact_Email`),
  CONSTRAINT `fk_email_university` FOREIGN KEY (`University_ID`) REFERENCES `UNIVERSITY` (`University_ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
SET @@SESSION.SQL_LOG_BIN = @MYSQLDUMP_TEMP_LOG_BIN;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-15 21:33:34
